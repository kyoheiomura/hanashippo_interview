import { SITE } from "@/data/site";

/**
 * ロゴ：たれ耳のあるふきだし（犬の顔）＋ひらがなの「はなしっぽ」＋小さなローマ字。
 * 読み上げは外側のリンクの aria-label が担当するので、ここは飾りとして扱う。
 */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-2">
      <TalkMark className={size === "lg" ? "h-11 w-[3.3rem]" : "h-8 w-[2.4rem] min-[400px]:h-9 min-[400px]:w-[2.7rem]"} />
      <span className="flex flex-col leading-none">
        <span className={`font-extrabold tracking-[0.04em] ${size === "lg" ? "text-[1.875rem]" : "text-[1.25rem] min-[400px]:text-[1.4375rem]"}`}>{SITE.name}</span>
        <span className="mt-1 text-[0.5625rem] font-bold tracking-[0.36em] text-sub">{SITE.nameEn}</span>
      </span>
    </span>
  );
}

/**
 * たれ耳のあるふきだし。ふきだしが、そのまま犬の顔になっている（たれ耳・白い口もと・大きめの鼻・ちょこんと出た舌）。
 * ふきだしのしっぽは、数秒おきにぱたぱたっとゆれる。
 * color はふきだしの色、dots は顔を描くか（小さく並べるときは false にして形だけにする）。still にすると、しっぽはゆれない。
 */
export function TalkMark({ className = "", color = "#b9a7f3", dots = true, still = false, delay }: { className?: string; color?: string; dots?: boolean; still?: boolean; delay?: string }) {
  const ears = "M12 9.5C6.5 8.5 2 12 2.2 18c.2 4.3 1.8 8 4.6 8 2.7 0 4.2-3 4.2-7zM36 9.5c5.5-1 10 2.5 9.8 8.5-.2 4.3-1.8 8-4.6 8-2.7 0-4.2-3-4.2-7z";
  return (
    <svg viewBox="0 0 48 40" className={`shrink-0 overflow-visible ${className}`} aria-hidden="true" focusable="false">
      <g className={still ? "wag-hover" : "wag wag-hover"} style={{ "--o": "17px 29px", "--d": delay } as React.CSSProperties}>
        <path d="M13.5 27.5c0 4.5-1.5 8-4.5 10.5 5.5-.5 9.5-3 12-7.5z" fill={color} />
      </g>
      <rect x="6" y="7" width="36" height="26" rx="13" fill={color} />
      {/* たれ耳：顔の色に、少し濃い色を重ねる */}
      <path d={ears} fill={color} />
      <path d={ears} fill="#1c1c1a" opacity=".2" />
      {dots && (
        <>
          <ellipse cx="24" cy="25" rx="8" ry="5.8" fill="#fff" opacity=".92" />
          <g fill="#1c1c1a">
            <circle cx="17.2" cy="17.5" r="2.1" />
            <circle cx="30.8" cy="17.5" r="2.1" />
            <path d="M21.3 21.6c0-1.2 1.2-1.9 2.7-1.9s2.7.7 2.7 1.9c0 1.3-1.3 2.2-2.7 2.2s-2.7-.9-2.7-2.2z" />
          </g>
          <circle cx="17.9" cy="16.8" r=".7" fill="#fff" />
          <circle cx="31.5" cy="16.8" r=".7" fill="#fff" />
          <path d="M22.3 26.4h3.4v1.8a1.7 1.7 0 0 1-3.4 0z" fill="#f47c9c" />
          <path d="M20.3 25.2q1.850 2 3.7 0q1.850 2 3.7 0" fill="none" stroke="#1c1c1a" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
