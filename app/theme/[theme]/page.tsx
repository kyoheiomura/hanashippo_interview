import { notFound } from "next/navigation";
import { ListPage } from "@/components/ListPage";
import { THEMES, themeOf, type ThemeSlug } from "@/data/vocab";
import { interviewsOfTheme } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ theme: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return THEMES.map((t) => ({ theme: t.slug }));
}

export async function generateMetadata({ params }: Props) {
  const t = themeOf((await params).theme);
  if (!t) return {};
  const count = interviewsOfTheme(t.slug).length;
  return pageMeta({
    title: `「${t.label}」の飼い主インタビュー`,
    description: `${t.lead}「${t.label}」について、ペットと暮らす人に聞いたインタビューを集めました。`,
    path: `/theme/${t.slug}/`,
    // 話が少ないテーマは、検索には載せない
    noindex: count < 2,
  });
}

export default async function ThemePage({ params }: Props) {
  const t = themeOf((await params).theme);
  if (!t) notFound();
  return (
    <ListPage
      crumbs={[
        { href: "/theme/", label: "テーマから読む" },
        { href: `/theme/${t.slug}/`, label: t.label },
      ]}
      title={`「${t.label}」の話`}
      lead={t.lead}
      current={`theme:${t.slug}`}
      items={interviewsOfTheme(t.slug as ThemeSlug)}
    />
  );
}
