"use client";

/**
 * 1文字ずつ打たれていく文章（トップの説明文）。打っているところを示す線（カーソル）は出さない。
 * - 行は渡したとおりに折る。まだ打っていない文字も場所だけ取っておくので、打つあいだに高さや折り返しは動かない。
 * - 読み上げには、はじめから全文を渡す。動きを減らす設定のとき・JS が動かないときは、全文をそのまま見せる。
 */
import { useEffect, useState } from "react";

export function TypeText({ lines, className = "", delay = 900, speed = 55 }: { /** 1行ずつ */ lines: string[]; className?: string; /** 打ちはじめるまで（ミリ秒） */ delay?: number; /** 1文字にかける時間（ミリ秒） */ speed?: number }) {
  // null のあいだは全文を見せる（サーバーで描いたとき・動きを減らす設定のとき）
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const text = lines.join("");
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    setCount(0);
    const step = () => {
      n += 1;
      setCount(n);
      // 読点・句点・中黒のあとは、ひと呼吸おく
      if (n < text.length) timer = setTimeout(step, "、。・".includes(text[n - 1]) ? speed * 5 : speed);
    };
    timer = setTimeout(step, delay);
    return () => clearTimeout(timer);
  }, [lines, delay, speed]);

  let seen = 0;
  return (
    <p className={`type ${className}`} aria-label={lines.join("")} data-on={count === null ? undefined : ""}>
      {lines.map((line) => {
        const start = seen;
        seen += line.length;
        const typed = count === null ? line.length : Math.max(0, Math.min(line.length, count - start));
        return (
          <span key={line} aria-hidden="true" className="inline-block">
            {line.slice(0, typed)}
            <span className="opacity-0">{line.slice(typed)}</span>
          </span>
        );
      })}
    </p>
  );
}
