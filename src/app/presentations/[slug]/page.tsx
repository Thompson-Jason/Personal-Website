import Player from "@/components/presentations/Player";
import { notFound } from "next/navigation";
import { getPresentations } from "@/lib/presentations";

export const dynamic = "error";

export async function generateStaticParams() {
  const talks = getPresentations().map(({ slug }) => ({ slug }));
  // A static export fails on an empty list. No talk can be named "_", so it renders the 404 page.
  return talks.length ? talks : [{ slug: "_" }];
}

function findTalk(slug: string) {
  return getPresentations().find((talk) => talk.slug === slug) ?? notFound();
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { title, description } = findTalk((await params).slug);
  return { title: `${title} | Jason Thompson`, description };
}

export default async function Presentation({ params }: Props) {
  const { slug } = await params;
  return <Player key={slug} talk={findTalk(slug)} />;
}
