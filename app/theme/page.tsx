import Link from "next/link";
import { PageHero } from "@/components/Parts";
import { PetIcon } from "@/components/PetIcon";
import { THEMES } from "@/data/vocab";
import { interviewsOfTheme } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "テーマから飼い主インタビューを読む",
  description: "出会い・お迎え、保護犬・保護猫、共働き、多頭ぐらし、シニア期、見送る。いまの自分に近いテーマから、飼い主さんのインタビューを読めます。",
  path: "/theme/",
});

export default function ThemesPage() {
  return (
    <>
      <PageHero crumbs={[{ href: "/theme/", label: "テーマから読む" }]} title="テーマから読む" lead="いまの自分に近い話、これからのために読んでおきたい話。テーマごとに、インタビューをまとめています。" />
      <div className="container-page pt-10 min-[768px]:pt-14">
        <ul className="grid gap-5 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
          {THEMES.map((t) => {
            const items = interviewsOfTheme(t.slug);
            const inner = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[1.25rem]">{t.label}</h2>
                  <span className="num shrink-0 rounded-full bg-yellow px-3 text-[0.8125rem] leading-[1.9]">
                    {items.length}
                    <span className="sr-only">本</span>
                  </span>
                </div>
                <p className="phrase mt-2 text-[0.875rem] leading-[1.9] text-sub">{t.lead}</p>
                <div aria-hidden="true" className="min-h-5 flex-1" />
                {items.length > 0 ? (
                  <div className="flex items-center justify-between">
                    <span className="flex -space-x-2">
                      {items.slice(0, 4).map((s, n) => (
                        <PetIcon key={s.slug} of={s} tilt={n % 2 ? "right" : "left"} className="size-11" sizes="88px" />
                      ))}
                    </span>
                    <span aria-hidden="true" className="link-quiet !text-[0.8125rem]">
                      読む
                    </span>
                  </div>
                ) : (
                  <p className="text-[0.75rem] font-bold text-sub">話を聞かせてくれる方を、さがしています</p>
                )}
              </>
            );
            return (
              <li key={t.slug} className="reveal">
                {items.length > 0 ? (
                  <Link href={`/theme/${t.slug}/`} className="card group flex h-full min-h-[12.5rem] flex-col p-7 transition-[translate] duration-300 hover:-translate-y-1">
                    {inner}
                  </Link>
                ) : (
                  <div className="flex h-full min-h-[12.5rem] flex-col rounded-[var(--radius-soft)] border-2 border-dashed border-line p-7">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
