"use client";

import { sendRequest } from "@/utils/api";
import { Favorite, PlayArrow } from "@mui/icons-material";
import { Box, Chip, Container } from "@mui/material";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface IProps {
  track: ITrackTop | null;
}

const LikeTrack = (props: IProps) => {
  const { data: session } = useSession();
  const route = useRouter();
  const [trackLikes, setTrackLikes] = useState<ITrackLike[] | null>(null);

  const { track } = props;

  const fetchData = async () => {
    if (session?.access_token) {
      const res = await sendRequest<IBackendRes<IModelPaginate<ITrackLike>>>({
        url: "http://localhost:8000/api/v1/likes",
        method: "GET",
        queryParams: {
          current: 1,
          pageSize: 100,
          sort: "-createdAt",
        },

        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });
      console.log("check session", session.access_token);
      if (res?.data?.result) {
        setTrackLikes(res?.data?.result);
      }
    }
  };
  useEffect(() => {
    fetchData();
  }, [session]);

  console.log("check trackLikes", trackLikes);
  const handleTrack = async () => {
    await sendRequest<IBackendRes<IModelPaginate<ITrackLike>>>({
      url: `http://localhost:8000/api/v1/likes`,
      method: "POST",
      body: {
        track: track?._id,
        quantity: trackLikes?.some((t) => t._id === track?._id) ? -1 : 1,
      },
      headers: {
        Authorization: `Bearer ${session?.access_token}`,
      },
    });

    fetchData();
    await sendRequest<IBackendRes<any>>({
      url: "/api/revalidate",
      method: "POST",
      queryParams: {
        tag: "track-by-id",
        secret: "levantruyen",
      },
    });
    route.refresh();
  };

  return (
    <Container
      disableGutters
      sx={{ display: "flex", padding: "12px", justifyContent: "space-between" }}
    >
      <Chip
        icon={<Favorite />}
        label="Like"
        variant="outlined"
        sx={{
          borderRadius: "5px",
        }}
        color={
          trackLikes?.some((t) => t._id === track?._id) ? "error" : "default"
        }
        onClick={() => handleTrack()}
        clickable
      />
      <Box
        sx={{
          display: "flex",
          gap: "4px",
        }}
      >
        <Chip
          icon={<PlayArrow color="disabled" />}
          label={track?.countPlay}
          sx={{
            border: "unset",
          }}
          variant="outlined"
        />
        <Chip
          icon={<Favorite color="disabled" />}
          label={track?.countLike}
          sx={{
            border: "unset",
          }}
          variant="outlined"
        />
      </Box>
    </Container>
  );
};

export default LikeTrack;
