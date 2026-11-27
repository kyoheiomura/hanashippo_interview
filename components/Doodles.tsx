/** 小さな飾り。読み上げない。色は currentColor */
import { TalkMark } from "@/components/Logo";

type P = { className?: string };

export const Paw = ({ className = "" }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false" fill="currentColor">
    <ellipse cx="9" cy="17" rx="4" ry="5.2" transform="rotate(-18 9 17)" />
    <ellipse cx="17" cy="9.5" rx="4" ry="5.4" transform="rotate(-6 17 9.5)" />
    <ellipse cx="26.5" cy="10.5" rx="4" ry="5.4" transform="rotate(10 26.5 10.5)" />
    <ellipse cx="33" cy="19" rx="3.8" ry="5" transform="rotate(24 33 19)" />
    <path d="M20.5 19c5.2 0 9.5 5 9.500 9.600 0 3.600-3.200 5-5.600 4.400-1.600-.4-2.600-1-4-1s-2.500.6-4 1c-2.600.7-5.800-.8-5.800-4.400 0-4.600 4.600-9.600 9.900-9.600z" />
  </svg>
);

export const Sparkle = ({ className = "" }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false" fill="currentColor">
    <path d="M20 2c1.4 9.5 5 14.600 16 18-11 3.400-14.600 8.500-16 18-1.400-9.500-5-14.600-16-18 11-3.400 14.600-8.500 16-18z" />
  </svg>
);

/** くるんと巻いたしっぽ（線画） */
export const Tail = ({ className = "" }: P) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={4.5} strokeLinecap="round">
    <path d="M33 36C33 22 27 9 17 8 8 7.200 4 15.500 8.500 20.500c3.500 3.800 9.500 1.500 8.500-3.500" />
  </svg>
);

/** 時計（読む時間のしるし） */
export const Clock = ({ className = "" }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.500V12l3 2" />
  </svg>
);

/** ふきだしが点々と続く。フッターの区切りに置く。ライラックと黄色が交互に、しっぽをふる */
export function TalkTrail({ className = "", count = 7 }: P & { count?: number }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-4 min-[768px]:gap-7 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <TalkMark key={i} dots={false} delay={`${-i * 0.6}s`} color={i % 2 ? "#ffe45e" : "#b9a7f3"} className={`h-7 w-[2.1rem] min-[768px]:h-8 min-[768px]:w-[2.4rem] ${i % 2 ? "translate-y-2" : "-translate-y-2"} ${i > 4 ? "hidden min-[480px]:block" : ""}`} />
      ))}
    </div>
  );
}
