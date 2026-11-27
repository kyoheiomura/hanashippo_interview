import Link from "next/link";
import { Cover } from "@/components/Cover";
import { Clock } from "@/components/Doodles";
import type { StorySummary } from "@/lib/view";

/**
 * インタビューカード。上に、その話だけの表紙。下に、その話の色の帯（だれの話か・読むボタン・テーマ）。
 * カード全体がリンク（見出しのリンクを全面に広げる）。
 */
export function StoryCard({ s, headingLevel = "h3", priority }: { s: StorySummary; headingLevel?: "h2" | "h3"; priority?: boolean }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-soft)] transition-[translate] duration-300 hover:-translate-y-1.5" style={{ "--c": s.cover.color } as React.CSSProperties}>
      <Cover s={s} priority={priority} />
      <div className="flex flex-1 flex-col bg-[var(--c)] px-5 pt-4 pb-5 text-white min-[768px]:px-6">
        <Heading className="text-[1.0625rem] leading-[1.6] min-[768px]:text-[1.1875rem]">
          <Link href={`/interview/${s.slug}/`} className="after:absolute after:inset-0 after:content-['']">
            {s.owner}さん
            <span className="mx-1.5 text-[0.8125rem] font-medium opacity-80">と</span>
            {s.pets}
            <span className="sr-only">
              のインタビュー「{s.catchphrase}」を読む
            </span>
          </Link>
        </Heading>
        <p className="text-[0.75rem] leading-[1.7] opacity-85">
          {s.petsNote}／{s.area}
        </p>
        <div aria-hidden="true" className="min-h-3 flex-1" />
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span aria-hidden="true" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-[0.8125rem] font-bold text-[var(--c)] transition-[gap] duration-300 group-hover:gap-3">
            <span className="size-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current" />
            インタビューを読む
          </span>
          <span className="flex items-center gap-2 text-[0.75rem] font-bold">
            <span className="num inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              <span className="sr-only">読む時間の目安</span>約{s.minutes}分
            </span>
            <span className="rounded-full border border-white/80 px-2.5 leading-[1.9]">{s.themes[0]?.label}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
