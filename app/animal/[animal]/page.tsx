import { notFound } from "next/navigation";
import { ListPage } from "@/components/ListPage";
import { ANIMALS, animalOf, type AnimalSlug } from "@/data/vocab";
import { interviewsOfAnimal } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ animal: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ANIMALS.map((k) => ({ animal: k.slug }));
}

export async function generateMetadata({ params }: Props) {
  const k = animalOf((await params).animal);
  if (!k) return {};
  return pageMeta({
    title: `${k.label}と暮らす人の飼い主インタビュー`,
    description: `${k.lead}出会いから、いまの暮らしまで。本人の言葉でじっくり読めます。`,
    path: `/animal/${k.slug}/`,
    noindex: interviewsOfAnimal(k.slug).length < 2,
  });
}

export default async function AnimalPage({ params }: Props) {
  const k = animalOf((await params).animal);
  if (!k) notFound();
  return <ListPage crumbs={[{ href: "/interview/", label: "インタビュー" }, { href: `/animal/${k.slug}/`, label: k.label }]} title={`${k.label}と暮らす人の話`} lead={k.lead} current={`animal:${k.slug}`} items={interviewsOfAnimal(k.slug as AnimalSlug)} />;
}
