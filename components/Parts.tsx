import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { getAnimalIndex, getThemeIndex } from "@/lib/content";

/** セクションの見出し：小さな欧文（飾り）＋和文の見出し。まんなかに置く（align="left" で左） */
export function SectionHead({ id, en, title, lead, align = "center" }: { id: string; en: string; title: ReactNode; lead?: ReactNode; align?: "center" | "left" }) {
  return (
    <div className={`reveal max-w-[36rem] ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p aria-hidden="true" className="label">
        {en}
      </p>
      <h2 id={id} className="section-title mt-4">
        {title}
      </h2>
      {lead && <p className="phrase mt-3 text-[0.9375rem] leading-[1.9] text-sub">{lead}</p>}
    </div>
  );
}

/** 内側のページの見出し。うすいライラックの面に、パンくず → h1 → 導入文 */
export function PageHero({ crumbs, title, lead, children }: { crumbs: Crumb[]; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className="mx-3 rounded-[2rem] bg-mist min-[768px]:mx-6 min-[768px]:rounded-[2.5rem]">
      <Breadcrumbs items={crumbs} />
      <div className="container-page pt-8 pb-12 min-[768px]:pt-12 min-[768px]:pb-16">
        <h1 className="pop-in max-w-[40rem] text-[clamp(1.625rem,1.2rem+1.8vw,2.5rem)] leading-[1.5] font-extrabold">{title}</h1>
        {lead && <div className="pop-in mt-4 max-w-[36rem] text-[0.9375rem] leading-[1.95]">{lead}</div>}
        {children}
      </div>
    </section>
  );
}

const item = "flex min-h-12 items-center gap-2.5 rounded-full border-2 py-1.5 pr-3 pl-5 text-[0.9375rem] font-bold transition-colors";
const on = "border-ink bg-ink text-white";
const off = "border-transparent bg-paper hover:border-lilac";
const Count = ({ n }: { n: number }) => (
  <span className="num rounded-full bg-yellow px-2.5 text-[0.75rem] leading-[1.9] text-ink">
    {n}
    <span className="sr-only">本</span>
  </span>
);

/**
 * しぼりこみのしるしの列。「すべて」→ どうぶつ → テーマ の順に並ぶ。数字はインタビューの本数。
 * current は今いる場所（"all"・"animal:dog"・"theme:hogo"）。
 */
export function FilterLinks({ current, withAll = false, animals = false, center = false }: { current?: string; withAll?: boolean; animals?: boolean; center?: boolean }) {
  return (
    <ul className={`flex flex-wrap gap-2.5 ${center ? "justify-center" : ""}`}>
      {withAll && (
        <li>
          <Link href="/interview/" aria-current={current === "all" ? "page" : undefined} className={`${item} !pr-5 ${current === "all" ? on : off}`}>
            すべて
          </Link>
        </li>
      )}
      {animals &&
        getAnimalIndex().map((k) => (
          <li key={k.slug} className={center ? "reveal reveal-pop" : ""}>
            <Link href={`/animal/${k.slug}/`} aria-current={current === `animal:${k.slug}` ? "page" : undefined} className={`${item} ${current === `animal:${k.slug}` ? on : off}`}>
              {k.label}
              <Count n={k.count} />
            </Link>
          </li>
        ))}
      {getThemeIndex().map((t) => (
        <li key={t.slug} className={center ? "reveal reveal-pop" : ""}>
          <Link href={`/theme/${t.slug}/`} aria-current={current === `theme:${t.slug}` ? "page" : undefined} className={`${item} ${current === `theme:${t.slug}` ? on : off}`}>
            {t.label}
            <Count n={t.count} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
