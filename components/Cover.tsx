import Image from "next/image";
import { Sparkle } from "@/components/Doodles";
import type { StorySummary } from "@/lib/view";

/**
 * インタビューの表紙。その話だけの色・組み方・言葉で作る、雑誌の表紙のような1枚（横 16:9）。
 * 画像ではなく HTML で組むので、文字はそのまま読めて、原稿（frontmatter の cover）を直せば変わる。
 * 大きさは、置かれた幅に合わせて全体が伸び縮みする（文字も余白も cqw で決めている）。
 * 組み方は3つ：collage＝写真3枚を重ねる／arch＝アーチ型の写真／panel＝色の面に白い文字。
 * 表紙の言葉はカードの見出しと重なるので、読み上げからは外し、写真の alt だけを残す。
 */

/** "*半年*かかりました。" → 強調つきの行にする */
function Line({ text, mark }: { text: string; mark: string }) {
  const parts = text.split("*");
  return (
    <span className="block whitespace-nowrap">
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i} className={mark}>
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </span>
  );
}

function Snap({ src, alt = "", className, ratio = "aspect-[4/5]", position, priority }: { src: string; alt?: string; className: string; ratio?: string; position?: string; priority?: boolean }) {
  return (
    <span className={`absolute block ${className}`}>
      <span className={`relative block overflow-hidden rounded-[1.6cqw] border-[0.9cqw] border-white bg-white ${ratio}`}>
        <Image src={src} alt={alt} fill priority={priority} sizes="(min-width: 900px) 320px, 45vw" className="object-cover" style={{ objectPosition: position }} />
      </span>
    </span>
  );
}

const Tape = ({ className }: { className: string }) => <span aria-hidden="true" className={`absolute block h-[2.6cqw] w-[9cqw] bg-yellow/85 ${className}`} />;

function Stamp({ text, sub, className }: { text: string; sub: string; className: string }) {
  return (
    <span className={`font-display absolute flex size-[12.5cqw] flex-col items-center justify-center rounded-full border-[0.45cqw] border-dashed border-[var(--c)] bg-white/70 text-center leading-none text-[var(--c)] ${className}`}>
      <span className="text-[1.25cqw] tracking-[0.12em]">{sub}</span>
      <span className="mt-[0.5cqw] text-[2.1cqw] font-black">{text}</span>
    </span>
  );
}

export function Cover({ s, priority, className = "" }: { s: StorySummary; priority?: boolean; className?: string }) {
  const c = s.cover;
  const [main, second = main, third = second] = s.photos;
  const panel = c.layout === "panel";
  // いちばん長い行が枠におさまる大きさにする（panel は文字の幅がせまい）
  const longest = Math.max(...c.lines.map((l) => l.replace(/\*/g, "").length));
  const lineSize = panel ? (longest > 9 ? "text-[3.85cqw]" : "text-[4.6cqw]") : longest > 11 ? "text-[4.3cqw]" : "text-[5.2cqw]";

  const text = (
    <span className={`absolute flex flex-col ${panel ? "top-[9cqw] right-[3cqw] w-[47cqw] text-white" : "top-[6.5cqw] left-[5.5cqw] w-[52cqw]"}`}>
      <span className="flex items-center gap-[1.4cqw]">
        <span className={`font-display text-[1.45cqw] font-extrabold tracking-[0.22em] uppercase ${panel ? "text-yellow" : "text-[var(--c)]"}`}>
          No.{String(s.no).padStart(2, "0")} — Interview
        </span>
      </span>
      <span className={`mt-[1.6cqw] self-start rounded-full px-[1.7cqw] py-[0.55cqw] text-[1.75cqw] leading-[1.5] font-bold ${panel ? "bg-white text-[var(--c)]" : "bg-[var(--c)] text-white"}`}>{c.kicker}</span>
      <span className={`mt-[2.2cqw] leading-[1.42] font-extrabold tracking-[0.01em] [font-feature-settings:'palt'] ${lineSize}`}>
        {c.lines.map((l) => (
          <Line key={l} text={l} mark={panel ? "rounded-[0.8cqw] bg-white px-[0.9cqw] text-[var(--c)]" : "bg-[linear-gradient(transparent_62%,var(--color-yellow)_62%)] text-[var(--c)]"} />
        ))}
      </span>
      <span className={`mt-[2cqw] hidden max-w-[40cqw] text-[1.75cqw] @[26rem]:block leading-[1.75] font-bold [word-break:auto-phrase] ${panel ? "text-white/90" : ""}`}>{c.sub}</span>
    </span>
  );

  const en = (
    <span className={`font-script absolute -rotate-[4deg] text-[4.4cqw] leading-none whitespace-nowrap ${panel ? "bottom-[4.5cqw] left-[5cqw] text-[var(--c)]" : "bottom-[4.6cqw] left-[5.5cqw] text-[var(--c)]"}`}>
      {c.en}
      <svg viewBox="0 0 120 8" aria-hidden="true" className="mt-[0.4cqw] block h-[0.9cqw] w-full fill-none stroke-current" preserveAspectRatio="none">
        <path d="M2 5C30 1 60 7 118 3" strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );

  return (
    <span className={`@container relative block ${className}`} style={{ "--c": c.color, "--t": c.tint } as React.CSSProperties}>
      <span className="relative block aspect-[16/9] overflow-hidden bg-[var(--t)] text-ink">
        {/* 地の模様：うすい点の方眼 */}
        <span aria-hidden="true" className="absolute inset-0 opacity-50 [background:radial-gradient(circle,rgb(28_28_26/0.13)_0.14cqw,transparent_0.16cqw)_0_0/2.6cqw_2.6cqw]" />

        {c.layout === "collage" && (
          <>
            <span aria-hidden="true" className="absolute -right-[10cqw] -bottom-[16cqw] size-[52cqw] rounded-full bg-[var(--c)] opacity-15" />
            <Snap src={third} className="right-[26cqw] bottom-[3.5cqw] w-[20cqw] -rotate-[7deg]" ratio="aspect-[3/2]" />
            <Snap src={main} alt={s.photoAlt} priority={priority} position={s.iconPosition} className="top-[5cqw] right-[4.5cqw] w-[30cqw] rotate-[4deg]" />
            <Snap src={second} className="right-[2.5cqw] bottom-[3cqw] w-[19cqw] rotate-[6deg]" ratio="aspect-[3/2]" />
            <Tape className="top-[3.6cqw] right-[15cqw] -rotate-[5deg]" />
            <Stamp text={c.stamp} sub="HANASHIPPO" className="top-[4cqw] right-[33cqw] -rotate-12" />
            <Sparkle className="absolute top-[30cqw] right-[36.5cqw] size-[3.4cqw] text-yellow" />
          </>
        )}

        {c.layout === "arch" && (
          <>
            <span aria-hidden="true" className="absolute right-[5cqw] bottom-0 h-[49cqw] w-[36cqw] rounded-t-full bg-[var(--c)]" />
            <span className="absolute right-[7.5cqw] bottom-0 block h-[45.5cqw] w-[31cqw] overflow-hidden rounded-t-full border-[0.9cqw] border-b-0 border-white bg-white">
              <Image src={main} alt={s.photoAlt} fill priority={priority} sizes="(min-width: 900px) 320px, 45vw" className="object-cover" style={{ objectPosition: s.iconPosition }} />
            </span>
            <Snap src={second} className="right-[32cqw] bottom-[4cqw] w-[19cqw] -rotate-[8deg]" ratio="aspect-[3/2]" />
            <Tape className="right-[38cqw] bottom-[15.3cqw] rotate-[6deg]" />
            <Stamp text={c.stamp} sub="HANASHIPPO" className="top-[3.5cqw] right-[1.5cqw] rotate-12" />
            <Sparkle className="absolute top-[6cqw] right-[42cqw] size-[3.6cqw] text-yellow" />
            <Sparkle className="absolute top-[13cqw] right-[39cqw] size-[1.9cqw] text-[var(--c)]" />
          </>
        )}

        {panel && (
          <>
            <span aria-hidden="true" className="absolute inset-y-0 right-0 w-[60cqw] bg-[var(--c)] [clip-path:polygon(16%_0,100%_0,100%_100%,0_100%)]" />
            <Snap src={second} className="top-[4cqw] left-[24cqw] w-[20cqw] rotate-[7deg]" ratio="aspect-[3/2]" />
            <span className="absolute top-[6.5cqw] left-[5cqw] block w-[29cqw] -rotate-[5deg] rounded-[1cqw] bg-white p-[1cqw] pb-[4.2cqw]">
              <span className="relative block aspect-[4/5] overflow-hidden rounded-[0.6cqw]">
                <Image src={main} alt={s.photoAlt} fill priority={priority} sizes="(min-width: 900px) 300px, 40vw" className="object-cover" style={{ objectPosition: s.iconPosition }} />
              </span>
            </span>
            <Tape className="top-[4.6cqw] left-[13cqw] -rotate-[9deg]" />
            <Stamp text={c.stamp} sub="HANASHIPPO" className="right-[3cqw] bottom-[3cqw] -rotate-12 !border-white !bg-transparent !text-white" />
          </>
        )}

        <span aria-hidden="true" className="contents">
          {text}
          {en}
        </span>
      </span>
    </span>
  );
}
