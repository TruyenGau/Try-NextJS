import WareTrack from "@/components/track/wave.track";
import { sendRequest } from "@/utils/api";
import { Container } from "@mui/material";
import { notFound, useSearchParams } from "next/navigation";
import slugify from "slugify";
import type { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const temp = (await params)?.slug?.split(".html") ?? [];
  const temp1 = temp[0]?.split("-") as string[];
  const id = temp1[temp1.length - 1];
  const res = await sendRequest<IBackendRes<ITrackTop>>({
    url: `http://localhost:8000/api/v1/tracks/${id}`,
    method: "GET",
    nextOption: { cache: "no-store" },
  });

  return {
    title: res.data?.title,
    description: res.data?.description,
    openGraph: {
      title: "Hỏi Dân IT",
      description: "Beyond Your Coding Skills",
      type: "website",
      images: [
        `https://raw.githubusercontent.com/hoidanit/images-hosting/master/eric.png`,
      ],
    },
  };
}

const DetailTrackPage = async (props: any) => {
  const { params } = props;
  const temp = params?.slug?.split(".html") ?? [];
  const temp1 = temp[0]?.split("-") as string[];
  const id = temp1[temp1.length - 1];
  console.log("chek id", id);
  const res = await sendRequest<IBackendRes<ITrackTop>>({
    url: `http://localhost:8000/api/v1/tracks/${id}`,
    method: "GET",
    nextOption: {
      // cache: "no-store",
      next: { tags: ["track-by-id"] },
    },
  });
  const res1 = await sendRequest<IBackendRes<IModelPaginate<IComment>>>({
    url: `http://localhost:8000/api/v1/tracks/comments`,
    method: "POST",
    queryParams: {
      current: 1,
      pageSize: 100,
      trackId: id,
      sort: "-createdAt",
    },
  });
  if (!res?.data) {
    notFound();
  }
  // await new Promise((resolve) => setTimeout(resolve, 3000));

  return (
    <div>
      <Container>
        <WareTrack
          track={res?.data ?? null}
          comment={res1?.data?.result ?? null}
        />
      </Container>
    </div>
  );
};

export default DetailTrackPage;
