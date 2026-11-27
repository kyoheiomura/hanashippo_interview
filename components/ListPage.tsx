import type { ReactNode } from "react";
import type { Crumb } from "@/components/Breadcrumbs";
import { InterviewGrid } from "@/components/InterviewCard";
import { FilterLinks, PageHero } from "@/components/Parts";
import type { InterviewEntry } from "@/lib/content";

/** インタビューの一覧ページの共通の形（すべて・テーマ別・どうぶつ別）。並びは新しい順だけ */
export function ListPage({ crumbs, title, lead, current, items }: { crumbs: Crumb[]; title: ReactNode; lead: ReactNode; current: string; items: InterviewEntry[] }) {
  return (
    <>
      <PageHero crumbs={crumbs} title={title} lead={lead}>
        <nav aria-label="しぼりこみ" className="pop-in mt-8" style={{ "--i": 1 } as React.CSSProperties}>
          <FilterLinks current={current} withAll animals />
        </nav>
      </PageHero>
      <div className="container-page pt-10 min-[768px]:pt-14">
        <p className="mb-6 text-[0.8125rem] font-bold text-sub">
          <span className="num text-[1.125rem] text-ink">{items.length}</span> 本のインタビュー（新しい順）
        </p>
        <InterviewGrid items={items} headingLevel="h2" priorityCount={3} />
      </div>
    </>
  );
}
