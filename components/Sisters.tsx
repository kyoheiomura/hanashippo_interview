import { SISTERS } from "@/data/site";

/** 姉妹サイト。触れると、そのサイトの色に変わる。まだ公開していないサイトは「準備中」として、リンクにしない */
export function Sisters() {
  return (
    <ul className="grid gap-5 min-[900px]:grid-cols-2">
      {SISTERS.map((s) => {
        const inner = (
          <>
            <div>
              <p className="flex items-center gap-2">
                <span aria-hidden="true" className="size-3 rounded-full" style={{ background: s.color }} />
                <span className="text-[0.75rem] font-bold text-sub transition-colors duration-300 group-hover:text-ink">{s.descriptor}</span>
              </p>
              <h3 className="mt-2 text-[1.25rem] min-[768px]:text-[1.5rem]">
                {s.name}
                {s.kana && `（${s.kana}）`}
                {s.url && <span className="sr-only">（新しいタブで開きます）</span>}
              </h3>
              <p className="mt-1 text-[0.9375rem] leading-[1.9] text-sub transition-colors duration-300 group-hover:text-ink">{s.lead}</p>
            </div>
            {s.url ? <span className="link-quiet mt-5">{s.cta}</span> : <span className="badge mt-5 self-start text-sub transition-colors duration-300 group-hover:text-ink">準備中</span>}
          </>
        );
        const box = "card flex h-full flex-col justify-between p-7 min-[768px]:p-9";
        return (
          <li key={s.name} className="reveal">
            {s.url ? (
              <a href={s.url} target="_blank" rel="noopener" className={`${box} group transition-colors duration-300 hover:bg-[var(--c)] focus-visible:bg-[var(--c)]`} style={{ "--c": s.color } as React.CSSProperties}>
                {inner}
              </a>
            ) : (
              <div className={`${box} group transition-colors duration-300 hover:bg-[var(--c)]`} style={{ "--c": s.color } as React.CSSProperties}>
                {inner}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
