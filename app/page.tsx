import Image from "next/image";
import Link from "next/link";
import { Cover } from "@/components/Cover";
import { SampleNote } from "@/components/InterviewCard";
import { JsonLd } from "@/components/JsonLd";
import { FilterLinks, SectionHead } from "@/components/Parts";
import { PetIcon } from "@/components/PetIcon";
import { Shelf } from "@/components/Shelf";
import { StoryCard } from "@/components/StoryCard";
import { Sisters } from "@/components/Sisters";
import { TypeText } from "@/components/TypeText";
import { WalkHero } from "@/components/WalkHero";
import { SITE } from "@/data/site";
import { getAllInterviews, petsLabel } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { toSummary, type StorySummary } from "@/lib/view";

/*
 * トップ。読みたくなる入口を、上から順に置く。
 * さんぽ（見出し → 歩くと新しいインタビューの表紙が出る）→ 飼い主さんのことば → 新しいインタビュー → テーマ
 * → 聞きかた → 話を聞かせてください → 姉妹サイト
 */
export const metadata = pageMeta({ absoluteTitle: SITE.defaultTitle, path: "/" });

/** はなしっぽの聞きかた。聞く → 書く → 確かめる の順に進むので番号を付ける */
const STEPS = [
  { verb: "ゆっくり聞く", body: "出会った日のことから順に、急がずに聞きます。話がまとまっていなくても、短くても、かまいません。話せるところまでで大丈夫です。" },
  { verb: "そのまま書く", body: "うまくいった話だけを選びません。困ったこと、迷ったこと、いまも答えが出ていないことも、本人の言葉のまま載せます。" },
  { verb: "確かめてもらう", body: "載せる前に、ご本人に原稿を読んでもらいます。載せたくないところは、載せません。名前はニックネーム、住まいは都道府県までです。" },
];

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

export default function Home() {
  const all = getAllInterviews();
  const stories = all.map(toSummary);
  const [first] = stories;

  return (
    <>
      <WalkHero
        intro={
          <>
            {/* 小さなふきだし。しっぽは下のまんなかで、見出しを指す */}
            <p className="pop-in relative inline-block rounded-full bg-paper px-5 py-1.5 text-[0.8125rem] leading-[1.6] font-bold after:absolute after:top-full after:left-1/2 after:-mt-px after:h-2.5 after:w-3.5 after:-translate-x-1/2 after:bg-paper after:[clip-path:polygon(0_0,100%_0,35%_100%)] after:content-[''] min-[768px]:text-[0.875rem]">ペットと暮らす</p>
            <h1 id="hero-title" className="mt-2 text-[clamp(1.875rem,min(1rem+4.2vw,8svh),4rem)] leading-[1.3] font-extrabold">
              <span className="pop-in block whitespace-nowrap" style={i(1)}>
                飼い主さんに、
              </span>
              <span className="pop-in block whitespace-nowrap" style={i(2)}>
                <span className="tail-line">
                  インタビュー
                  <svg viewBox="0 0 180 20" preserveAspectRatio="none" style={{ aspectRatio: "13.5 / 1" }} aria-hidden="true" focusable="false">
                    <path pathLength={1} strokeWidth={4.4} d="M4 12C16 5 28 5 40 11s24 7 36 0 24-6 36 0 22 8 34 4c9-3 16-3 21 1 6 5 2 12-4 11-5-1-5-7 0-8" />
                  </svg>
                </span>
                ！
              </span>
            </h1>
            <TypeText
              className="phrase mx-auto mt-5 max-w-[30rem] text-[0.9375rem] leading-[2] font-bold min-[768px]:text-[1rem]"
              lines={["ペットと暮らす飼い主さんに、", "うちの子との出会い・好きなところ・", "いまの暮らしを聞きました。"]}
            />
            <div className="pop-in mt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-3" style={i(4)}>
              <Link href="/interview/" className="btn-primary">
                飼い主さんの話を読む
              </Link>
              <Link href="/join/" className="link-quiet">
                うちの子の話を聞かせる
              </Link>
            </div>
          </>
        }
        stops={[
          ...stories.slice(0, 3).map((s, n) => <HeroStop key={s.slug} s={s} priority={n === 0} />),
          <div key="join" className="bubble !w-[min(100%,34rem)] px-7 py-8 text-center min-[768px]:px-12 min-[768px]:py-11">
            <p className="label">Next interview</p>
            <p className="phrase mt-4 text-[clamp(1.375rem,1.1rem+1.4vw,2rem)] leading-[1.55] font-extrabold">
              <span className="inline-block">つぎのインタビューは、</span>
              <span className="inline-block">あなたと、うちの子</span>
              <span className="inline-block">かもしれません。</span>
            </p>
            <Link href="/join/" className="btn-primary mt-6">
              うちの子の話を聞かせる
            </Link>
          </div>,
          <div key="seasons" className="bubble !w-[min(100%,34rem)] px-7 py-8 text-center min-[768px]:px-12 min-[768px]:py-11">
            <p className="label">All year round</p>
            <p className="phrase mt-4 text-[clamp(1.375rem,1.1rem+1.4vw,2rem)] leading-[1.55] font-extrabold">
              <span className="inline-block">春も、夏も、秋も、冬も。</span>
              <span className="inline-block">となりには、うちの子。</span>
            </p>
            <p className="phrase mt-3 text-[0.875rem] leading-[1.9] min-[768px]:text-[0.9375rem]">そんな毎日の話を、ひとりずつ聞いていきます。</p>
            <Link href="/interview/" className="btn-primary mt-5">
              飼い主さんの話を読む
            </Link>
          </div>,
        ]}
      />

      <section aria-labelledby="voices" className="mx-3 overflow-hidden rounded-[2rem] bg-mist py-12 min-[768px]:mx-6 min-[768px]:rounded-[2.5rem] min-[768px]:py-20">
        <div className="container-page">
          <SectionHead id="voices" en="Voices" title="飼い主さんの、ことば" lead="話の途中で、聞き手のペンが止まったひとこと。つづきは記事で読めます。" />
          <ul className={all.length > 1 ? "-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] min-[900px]:mx-0 min-[900px]:mt-10 min-[900px]:grid min-[900px]:grid-cols-3 min-[900px]:gap-8 min-[900px]:overflow-visible min-[900px]:px-0 [&::-webkit-scrollbar]:hidden" : "mx-auto mt-8 max-w-[34rem] min-[900px]:mt-10"}>
            {all.slice(0, 3).map((s) => (
              <li key={s.slug} className={`reveal reveal-pop flex flex-col ${all.length > 1 ? "w-[84%] shrink-0 snap-center min-[900px]:w-auto" : ""}`}>
                <p className="bubble phrase flex-1 px-6 py-6 text-[1rem] leading-[1.9] font-bold min-[900px]:px-7 min-[900px]:py-7 min-[900px]:text-[1.0625rem]">「{s.hook}」</p>
                <Link href={`/interview/${s.slug}/`} className="group mt-6 flex items-center gap-4 pl-3">
                  <PetIcon of={s} className="size-16" />
                  <span className="text-[0.8125rem] leading-[1.6]">
                    <span className="block font-bold">
                      {s.owner.name}さん<span className="font-medium text-sub">（{petsLabel(s)}）</span>
                    </span>
                    <span className="link-quiet !text-[0.8125rem]">つづきを読む</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {all.length > 1 && (
            <p aria-hidden="true" className="mt-4 text-center text-[0.75rem] font-bold text-sub min-[900px]:hidden">
              ← 横にスワイプできます →
            </p>
          )}
          <SampleNote className="mt-6 text-center min-[900px]:mt-10" />
        </div>
      </section>

      <section aria-labelledby="latest" className="container-page pt-20 min-[768px]:pt-28">
        <div className="reveal flex flex-wrap items-end gap-x-6 gap-y-3">
          <p aria-hidden="true" className="font-display text-[clamp(2.75rem,1.2rem+7vw,6.5rem)] leading-[0.9] font-black tracking-[-0.01em] [text-shadow:0.045em_0.045em_0_var(--color-lilac)]">
            INTERVIEWS
          </p>
          <h2 id="latest" className="mb-1 rounded-full bg-ink px-5 py-1 text-[0.9375rem] tracking-[0.12em] text-white min-[768px]:mb-3 min-[768px]:text-[1.0625rem]">
            新しいインタビュー
          </h2>
        </div>
        <p className="reveal mt-4 text-[0.9375rem] leading-[1.9] text-sub">{stories.length > 1 && "背表紙を押すと、その話の表紙がひらきます。"}1本を読むのに、5分ほど。お茶をいれてから、どうぞ。</p>
        {/* 2本以上あるときは本棚。1本だけのときは、表紙のカードを1枚だけ置く */}
        {stories.length > 1 ? (
          <>
            <div className="reveal mt-8 min-[768px]:mt-10">
              <Shelf items={stories} covers={stories.map((s, n) => <Cover key={s.slug} s={s} priority={n === 0} />)} cards={stories.map((s) => <StoryCard key={s.slug} s={s} />)} />
            </div>
            <p className="reveal mt-10 text-center">
              <Link href="/interview/" className="btn-outline">
                {all.length}本すべてを読む
              </Link>
            </p>
          </>
        ) : (
          first && (
            <div className="reveal mt-8 max-w-[40rem] min-[768px]:mt-10">
              <StoryCard s={first} />
              <SampleNote className="mt-5" />
            </div>
          )
        )}
      </section>

      <section aria-labelledby="themes" className="container-page pt-20 min-[768px]:pt-28">
        <SectionHead id="themes" en="Themes" title="テーマから読む" lead="いまの自分に近い話から。数字は、インタビューの本数です。" />
        <div className="mt-10">
          <FilterLinks animals center />
        </div>
      </section>

      <section aria-labelledby="how" className="container-page pt-20 min-[768px]:pt-28">
        <SectionHead id="how" en="How we listen" title={`${SITE.name}の、聞きかた`} lead="うちの子の話を、安心して話してもらうために決めていることです。" />
        <ol className="mt-12 grid gap-9 min-[768px]:grid-cols-3 min-[768px]:gap-8">
          {STEPS.map((s, idx) => (
            <li key={s.verb} className="reveal reveal-pop card relative p-7 pt-10">
              <span aria-hidden="true" className="num absolute -top-5 left-6 flex size-11 items-center justify-center rounded-full bg-ink text-[1.125rem] text-white">
                {idx + 1}
              </span>
              <p className="text-[1.375rem] font-extrabold">{s.verb}</p>
              {/* 幅のせまいカードなので、文節では折らずに行の端まで詰める */}
              <p className="mt-3 text-[0.9375rem] leading-[1.95] [word-break:normal]">{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="reveal mt-10 text-center">
          <Link href="/about/" className="link-quiet">
            {SITE.name}について、くわしく読む
          </Link>
        </p>
      </section>

      <section aria-labelledby="join-cta" className="container-page pt-20 min-[768px]:pt-28">
        <div className="reveal relative overflow-hidden rounded-[2rem] bg-lilac min-[768px]:rounded-[2.5rem]">
          <div className="relative grid items-center min-[900px]:grid-cols-2 min-[900px]:gap-8">
            <div className="p-8 min-[768px]:p-14">
              <h2 id="join-cta" className="text-[clamp(1.625rem,1.2rem+1.8vw,2.5rem)] leading-[1.5] font-extrabold">
                うちの子の話、
                <br />
                聞かせてください。
              </h2>
              <p className="mt-4 max-w-[26rem] text-[0.9375rem] leading-[2]">犬も、猫も、うさぎも、鳥も。特別なできごとがなくてもかまいません。「うちの子の話ならいくらでもできる」という方を、お待ちしています。</p>
              <Link href="/join/" className="btn-primary mt-7">
                取材の流れを読む
              </Link>
            </div>
            <div className="relative min-h-[15rem] self-stretch min-[900px]:min-h-[24rem]">
              <Image src="/images/interview/top-poodle.jpg" alt="" fill sizes="(min-width: 900px) 40vw, 100vw" className="object-cover min-[900px]:rounded-l-[6rem]" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="sister" className="container-page pt-20 min-[768px]:pt-28">
        <SectionHead id="sister" en="Sister sites" title="姉妹サイト" lead="うちの子との暮らしを、べつの角度から。" />
        <div className="mt-10">
          <Sisters />
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE.name,
          alternateName: `${SITE.name} ${SITE.kind}`,
          url: `${SITE.url}/`,
          description: SITE.description,
          inLanguage: "ja",
        }}
      />
    </>
  );
}

/** さんぽのとちゅうで大きく出す、新しいインタビューの表紙。白いふきだしの中に、表紙・だれの話か・読むボタンをまとめる（景色の上に文字をじかに置かない） */
function HeroStop({ s, priority }: { s: StorySummary; priority?: boolean }) {
  return (
    <div className="bubble p-[2.2%]">
      <span aria-hidden="true" className="font-display absolute -top-3.5 left-6 z-10 -rotate-3 rounded-full bg-ink px-4 py-2 text-[0.6875rem] leading-none font-extrabold tracking-[0.14em] text-yellow min-[768px]:text-[0.8125rem]">
        ＊ NEW INTERVIEW
      </span>
      <Link href={`/interview/${s.slug}/`} className="group block">
        <Cover s={s} priority={priority} className="overflow-hidden rounded-[1.15rem]" />
        <span className="sr-only">
          新しいインタビュー：{s.owner}さんと{s.pets}「{s.catchphrase}」を読む
        </span>
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2 pt-3 pb-1 min-[768px]:px-3 min-[768px]:pt-4">
        <p className="text-[0.875rem] leading-[1.6] font-extrabold min-[768px]:text-[1.0625rem]">
          {s.owner}さん<span className="mx-1 font-medium text-sub">と</span>
          {s.pets.split("・")[0]}
          {s.pets.includes("・") && "たち"}
          {SITE.isDummyContent && <span className="ml-3 text-[0.6875rem] font-bold text-sub">※ 掲載イメージです</span>}
        </p>
        <Link href={`/interview/${s.slug}/`} aria-hidden="true" tabIndex={-1} className="btn-primary !min-h-10 !px-5 !text-[0.8125rem]">
          インタビューを読む
        </Link>
      </div>
    </div>
  );
}
