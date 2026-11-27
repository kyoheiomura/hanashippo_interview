"use client";

/**
 * インタビューの本棚（トップ）。ひらいている1冊は表紙が見え、ほかは背表紙で並ぶ。
 * 背表紙を押すと、その1冊がひらく。左右のボタンでも送れる。
 * 狭い画面では本棚にせず、表紙のカードを横にスワイプして見る。
 */
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { TalkMark } from "@/components/Logo";
import { no2 } from "@/lib/format";
import type { StorySummary } from "@/lib/view";

export function Shelf({ items, covers, cards }: { items: StorySummary[]; /** 表紙（items と同じ順）。サーバー側で描いたものを受けとる */ covers: ReactNode[]; /** 狭い画面用のカード */ cards: ReactNode[] }) {
  const [active, setActive] = useState(0);
  const go = (d: 1 | -1) => setActive((a) => (a + d + items.length) % items.length);
  const round = "flex size-12 items-center justify-center rounded-full border-2 border-ink transition-colors bg-paper hover:border-lilac hover:bg-lilac";

  return (
    <div>
      {/* 広い画面：本棚 */}
      <div className="hidden min-[1000px]:block">
        <ul className="flex h-[33.5rem] gap-2.5">
          {items.map((s, i) => {
            const open = i === active;
            return (
              <li key={s.slug} className={`relative min-w-0 overflow-hidden rounded-[1.25rem] transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "grow-[1] basis-0" : "w-[4.5rem] flex-none"}`} style={{ "--c": s.cover.color } as React.CSSProperties}>
                {open ? (
                  <article className="pop-in group flex h-full flex-col bg-paper" style={{ "--i": -1.2 } as React.CSSProperties}>
                    <div className="shrink-0">{covers[i]}</div>
                    <div className="flex min-h-0 flex-1 items-end justify-between gap-6 px-7 pt-4 pb-6">
                      <div className="min-w-0">
                        <p className="flex items-center gap-3">
                          <span className="font-display text-[1.5rem] leading-none font-black">{no2(s.no)}</span>
                          <span className="rounded-full bg-[var(--c)] px-3 text-[0.75rem] leading-[1.9] font-bold text-white">{s.themes[0]?.label}</span>
                        </p>
                        <h3 className="mt-2 text-[1.25rem] leading-[1.5]">
                          <Link href={`/interview/${s.slug}/`} className="after:absolute after:inset-0 after:content-['']">
                            {s.owner}さん<span className="mx-1.5 text-[0.875rem] font-medium text-sub">と</span>
                            {s.pets}
                            <span className="sr-only">のインタビュー「{s.catchphrase}」を読む</span>
                          </Link>
                        </h3>
                        <p className="text-[0.75rem] text-sub">
                          {s.petsNote}／{s.area}
                        </p>
                        <p className="mt-2 truncate text-[0.75rem] font-bold text-[var(--c)]">{s.themes.map((t) => `#${t.label}`).join("　")}</p>
                      </div>
                      <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--c)] transition-transform duration-300 group-hover:translate-x-1">
                        <span className="mr-1 size-2.5 rotate-45 border-t-2 border-r-2 border-white" />
                      </span>
                    </div>
                  </article>
                ) : (
                  <button type="button" onClick={() => setActive(i)} className="spine group flex h-full w-full flex-col items-center bg-[var(--c)] pt-3 pb-4 text-white">
                    <span className="sr-only">
                      {s.owner}さんと{s.pets}の話をひらく
                    </span>
                    <span aria-hidden="true" className="font-display rounded-md bg-yellow px-1.5 py-1 text-[0.6875rem] leading-none font-black text-ink">
                      No.{no2(s.no)}
                    </span>
                    <TalkMark still dots={false} color="#ffffff" className="mt-4 h-6 w-[1.8rem] opacity-90" />
                    <span aria-hidden="true" className="mt-4 flex-1 overflow-hidden text-[0.9375rem] font-extrabold tracking-[0.12em] [writing-mode:vertical-rl]">
                      {s.owner}さん<span className="my-1.5 text-[0.6875rem] font-medium opacity-80">と</span>
                      {s.pets.split("・")[0]}
                      {s.pets.includes("・") && "たち"}
                    </span>
                    <span aria-hidden="true" className="mt-3 text-[0.625rem] font-bold tracking-[0.1em] opacity-80 [writing-mode:vertical-rl]">
                      {s.themes[0]?.label}
                    </span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex items-center justify-between">
          <p aria-live="polite" className="flex items-center gap-5">
            <span className="font-display leading-none">
              <span className="text-[1.75rem] font-black">{no2(active + 1)}</span>
              <span className="text-[0.9375rem] font-extrabold"> / {no2(items.length)}</span>
            </span>
            <span aria-hidden="true" className="flex gap-1.5">
              {items.map((s, i) => (
                <span key={s.slug} className={`h-1 w-9 rounded-full transition-colors ${i === active ? "bg-ink" : "bg-ink/15"}`} />
              ))}
            </span>
          </p>
          <div className="flex gap-3">
            <button type="button" onClick={() => go(-1)} className={round}>
              <span className="sr-only">前の話</span>
              <span aria-hidden="true" className="ml-1 size-2.5 -rotate-135 border-t-2 border-r-2 border-ink" />
            </button>
            <button type="button" onClick={() => go(1)} className={round}>
              <span className="sr-only">次の話</span>
              <span aria-hidden="true" className="mr-1 size-2.5 rotate-45 border-t-2 border-r-2 border-ink" />
            </button>
          </div>
        </div>
      </div>

      {/* 狭い画面：横にスワイプ */}
      <div className="min-[1000px]:hidden">
        <ul className="rail -mx-5 px-5 pb-2 [scroll-padding-inline:1.25rem]">
          {cards.map((c, i) => (
            <li key={items[i].slug} className="w-[86%] min-[560px]:w-[62%]">
              {c}
            </li>
          ))}
        </ul>
        <p aria-hidden="true" className="mt-4 text-center text-[0.75rem] font-bold text-sub">
          ← 横にスワイプできます →
        </p>
      </div>
    </div>
  );
}
