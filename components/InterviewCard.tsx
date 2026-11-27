import { Clock } from "@/components/Doodles";
import { StoryCard } from "@/components/StoryCard";
import { themeOf } from "@/data/vocab";
import { petsLabel, type InterviewEntry } from "@/lib/content";
import { toSummary } from "@/lib/view";

export function ThemeChips({ slugs, className = "" }: { slugs: readonly string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {slugs.map((t) => (
        <li key={t} className="chip">
          {themeOf(t)?.label}
        </li>
      ))}
    </ul>
  );
}

/** 読む時間のしるし（「約6分」） */
export function ReadTime({ minutes, className = "" }: { minutes: number; className?: string }) {
  return (
    <span className={`num inline-flex items-center gap-1 text-[0.75rem] ${className}`}>
      <Clock className="size-3.5" />
      <span className="sr-only">読む時間の目安</span>約{minutes}分
    </span>
  );
}

/** だれの、どの子の話か（「まきさん と こむぎちゃん」）。カードと記事で同じ書き方にする */
export function Byline({ s }: { s: InterviewEntry }) {
  return (
    <>
      {s.owner.name}さん
      <span className="mx-1 font-medium text-sub">と</span>
      {petsLabel(s)}
    </>
  );
}

/** インタビューカードの一覧。表紙を大きく見せたいので、広い画面でも2列まで */
export function InterviewGrid({ items, headingLevel, priorityCount = 0, note = true }: { items: InterviewEntry[]; headingLevel?: "h2" | "h3"; priorityCount?: number; /** 掲載イメージの注釈を下に添えるか */ note?: boolean }) {
  return (
    <>
      <ul className="grid gap-6 min-[768px]:grid-cols-2 min-[1024px]:gap-8">
        {items.map((s, i) => (
          <li key={s.slug} className="reveal">
            <StoryCard s={toSummary(s)} headingLevel={headingLevel} priority={i < priorityCount} />
          </li>
        ))}
      </ul>
      {note && items.length > 0 && <SampleNote />}
    </>
  );
}

/**
 * いま載っているインタビューは掲載イメージ用の架空のものなので、その人の言葉や写真を見せる場所の下に必ず添える。
 * 同じページに何度も出さない。実際のインタビューに入れ替えたら、このコンポーネントごと消す。
 */
export function SampleNote({ className = "mt-8" }: { className?: string }) {
  return <p className={`${className} text-[0.75rem] leading-[1.9] text-sub`}>※ いまは掲載イメージです。飼い主さんとうちの子は架空のもので、写真はAIで作成しています。実際のインタビューは、集まり次第掲載します。</p>;
}
