/**
 * インタビューの本文（MDX）で使える部品。CMS のリッチテキストに置き換えやすいよう、数を絞る。
 *   ## 章の見出し            章（目次に出る）。lib/mdx.tsx が <ChapterTitle> に置きかえる
 *   <Q>質問</Q>              聞き手の質問。黒いふきだしで出る。答えは、その下にふつうの段落で書く
 *   <Photo src alt caption align />  写真。align="left" で文章の左に回りこむ（省くと中央）
 *   <Quote>言葉</Quote>      本文から抜き出した、大きく見せる言葉（1記事に1〜2回まで）
 *   <Note>補足</Note>        編集部からの補足（用語の説明、相談先の案内など）
 */
import Image from "next/image";
import type { ReactNode } from "react";

export function ChapterTitle({ id, no, children }: { id: string; no: string; children: ReactNode }) {
  return (
    <h2 id={id} className="!mt-20 flex scroll-mt-28 items-start gap-4 first:!mt-0 min-[768px]:!mt-28">
      <span aria-hidden="true" className="num mt-1 flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-[1.125rem] text-white">
        {Number(no)}
      </span>
      <span className="text-[clamp(1.375rem,1.15rem+1vw,1.875rem)] leading-[1.55] font-extrabold">{children}</span>
    </h2>
  );
}

/** 聞き手の質問。右に寄せた黒いふきだし（しっぽは右下）。その下に、飼い主さんの答えが続く */
export function Q({ children }: { children: ReactNode }) {
  return (
    <h3 className="!mt-14 clear-both flex justify-end pb-3">
      <span className="bubble bubble-ink bubble-right phrase max-w-[88%] px-6 py-4 text-[0.9375rem] leading-[1.8] font-bold min-[768px]:max-w-[80%] min-[768px]:text-[1rem]">
        <span className="sr-only">質問：</span>
        {children}
      </span>
    </h3>
  );
}

export function Quote({ children }: { children: ReactNode }) {
  return <blockquote className="bubble phrase !my-14 clear-both px-7 py-8 text-center text-[1.25rem] leading-[1.8] font-extrabold min-[768px]:px-10 min-[768px]:text-[1.5rem]">{children}</blockquote>;
}

export function Photo({ src, alt, caption, align = "center" }: { src: string; alt: string; caption?: string; align?: "center" | "left" }) {
  return (
    <figure className={align === "left" ? "!mt-6 min-[768px]:float-left min-[768px]:mr-8 min-[768px]:mb-3 min-[768px]:w-[46%]" : "!my-8 clear-both"}>
      <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-soft)] bg-mist">
        <Image src={src} alt={alt} fill sizes={align === "left" ? "(min-width: 768px) 340px, 100vw" : "(min-width: 768px) 740px, 100vw"} className="object-cover" />
      </div>
      {caption && <figcaption className="mt-2 text-[0.75rem] leading-relaxed text-sub">{caption}</figcaption>}
    </figure>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="!my-10 clear-both rounded-2xl border-2 border-dashed border-lilac px-6 py-5 text-[0.875rem] leading-[1.95] [&_p]:!leading-[1.95]">
      <p className="mb-1 text-[0.75rem] font-bold text-sub">編集部より</p>
      {children}
    </aside>
  );
}

export const mdxComponents = { ChapterTitle, Q, Quote, Photo, Note };
