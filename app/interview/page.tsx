import { SampleNote } from "@/components/InterviewCard";
import { FilterLinks, PageHero } from "@/components/Parts";
import { StoryBrowser } from "@/components/StoryBrowser";
import { StoryCard } from "@/components/StoryCard";
import { getAllInterviews, getAnimalIndex } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { toSummary } from "@/lib/view";

export const metadata = pageMeta({
  title: "飼い主さんのインタビュー一覧",
  description: "ペットと暮らす人に、うちの子の話をじっくり聞いたインタビューの一覧です。犬、猫、ちいさな家族。名前やテーマから、読みたい話をさがせます。",
  path: "/interview/",
});

/* インタビューの一覧。大きな欧文の見出し → さがす・しぼる → 表紙のカード → テーマへの入口 */
export default function InterviewsPage() {
  const items = getAllInterviews().map(toSummary);
  return (
    <>
      <PageHero
        crumbs={[{ href: "/interview/", label: "インタビュー" }]}
        title={
          <>
            <span aria-hidden="true" className="font-display block text-[clamp(2.75rem,1.4rem+6.4vw,6rem)] leading-[0.95] font-black tracking-[-0.01em] [text-shadow:0.045em_0.045em_0_var(--color-lilac)]">
              INTERVIEWS
            </span>
            <span className="mt-4 inline-block rounded-full bg-ink px-5 py-1 text-[0.9375rem] tracking-[0.12em] text-white min-[768px]:text-[1.0625rem]">飼い主さんのインタビュー</span>
          </>
        }
        lead="うちの子の話を、ひとりずつ、じっくり聞きました。星や順位は付けていません。気になる表紙から読んでください。"
      />
      <div className="container-page pt-10 min-[768px]:pt-14">
        <StoryBrowser kinds={getAnimalIndex().map((k) => ({ slug: k.slug, label: k.label }))} items={items.map((s, i) => ({ slug: s.slug, search: s.search, kinds: s.kinds, card: <StoryCard s={s} headingLevel="h2" priority={i < 2} /> }))} />
        <SampleNote />
        <section aria-labelledby="by-theme" className="pt-16 min-[768px]:pt-20">
          <h2 id="by-theme" className="text-[1.25rem] min-[768px]:text-[1.5rem]">
            テーマから読む
          </h2>
          <div className="mt-5">
            <FilterLinks />
          </div>
        </section>
      </div>
    </>
  );
}
