"use client";

/**
 * インタビューの一覧（/interview/）。名前・種類・テーマの言葉でさがせて、どうぶつでしぼれる。並びは新しい順だけ。
 * カードはサーバー側で描いたものを受けとり、ここでは「どれを見せるか」だけを決める。
 */
import { useMemo, useState, type ReactNode } from "react";

export type BrowserItem = { slug: string; search: string; kinds: string[]; card: ReactNode };

export function StoryBrowser({ items, kinds }: { items: BrowserItem[]; kinds: { slug: string; label: string }[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const shown = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((s) => (kind === "all" || s.kinds.includes(kind)) && words.every((w) => s.search.includes(w)));
  }, [items, q, kind]);

  const pill = (on: boolean) => `min-h-11 rounded-full border-2 px-5 text-[0.875rem] font-bold transition-colors ${on ? "border-ink bg-ink text-white" : "border-transparent bg-paper hover:border-lilac"}`;

  return (
    <div>
      <div className="flex flex-col gap-4 min-[768px]:flex-row min-[768px]:items-end min-[768px]:justify-between">
        <div role="group" aria-label="どうぶつでしぼる" className="flex flex-wrap gap-2">
          {[{ slug: "all", label: "すべて" }, ...kinds].map((k) => (
            <button key={k.slug} type="button" aria-pressed={kind === k.slug} onClick={() => setKind(k.slug)} className={pill(kind === k.slug)}>
              {k.label}
            </button>
          ))}
        </div>
        <label className="relative block min-[768px]:w-[20rem]">
          <span className="sr-only">名前・種類・テーマでさがす</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 fill-none stroke-ink stroke-2">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.500 4.500" strokeLinecap="round" />
          </svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="名前・種類・テーマでさがす" className="field !pr-5 !pl-11" />
        </label>
      </div>
      <p aria-live="polite" className="mt-6 mb-5 text-[0.8125rem] font-bold text-sub">
        <span className="font-display text-[1.375rem] font-black text-ink">{shown.length}</span> 本のインタビュー（新しい順）
      </p>
      {shown.length > 0 ? (
        <ul className="grid gap-6 min-[768px]:grid-cols-2 min-[1024px]:gap-8">
          {shown.map((s) => (
            <li key={s.slug}>{s.card}</li>
          ))}
        </ul>
      ) : (
        <p className="bubble inline-block px-7 py-5 font-bold">その言葉の話は、まだ聞けていません。ほかの言葉でさがしてみてください。</p>
      )}
    </div>
  );
}
