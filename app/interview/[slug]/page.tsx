import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Byline, InterviewGrid, ReadTime, SampleNote, ThemeChips } from "@/components/InterviewCard";
import { JsonLd } from "@/components/JsonLd";
import { PetIcon } from "@/components/PetIcon";
import { ReadingProgress } from "@/components/ReadingProgress";
import { SITE } from "@/data/site";
import { animalOf, themeOf } from "@/data/vocab";
import { getAllInterviews, getInterview, petAge, petName, petsLabel, togetherSpan } from "@/lib/content";
import { formatDate, formatYm, isoDate, no2 } from "@/lib/format";
import { chaptersOf, renderInterview } from "@/lib/mdx";
import { pageMeta } from "@/lib/meta";

/*
 * 飼い主さんのインタビュー記事。上から、
 *   写真と見出し（一言・だれの話か・導入文） → この話に出てくる子 → 目次 → 章ごとの質問と答え
 *   → 取材を終えて → 前後の記事 → ほかの人の話
 * の順。本文が主役。聞き手の言葉は黒いふきだし、飼い主さんの言葉は地の文と白いふきだし。
 */
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllInterviews().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const s = getInterview((await params).slug);
  if (!s) return {};
  return pageMeta({
    title: `「${s.catchphrase}」${s.owner.name}さんと${petsLabel(s)}のインタビュー`,
    description: s.lead,
    path: `/interview/${s.slug}/`,
    ogType: "article",
  });
}

export default async function InterviewPage({ params }: Props) {
  const s = getInterview((await params).slug);
  if (!s) notFound();

  const all = getAllInterviews();
  const chapters = chaptersOf(s.body);
  const body = await renderInterview(s.body);
  const theme = themeOf(s.themes[0]);

  // 一覧と同じ並び（新しい順）で、ひとつ新しい話・ひとつ前の話
  const idx = all.findIndex((o) => o.slug === s.slug);
  const no = all.length - idx;
  const newer = all[idx - 1];
  const older = all[idx + 1];
  // 「おすすめ」ではなく、同じテーマの話を新しい順に。足りなければ、ほかの話で埋める
  const others = all.filter((o) => o.slug !== s.slug);
  const sameTheme = others.filter((o) => o.themes.some((t) => s.themes.includes(t)));
  const related = [...sameTheme, ...others.filter((o) => !sameTheme.includes(o))].slice(0, 3);

  return (
    <>
      <ReadingProgress targetId="body" />
      <section className="mx-3 rounded-[2rem] bg-[var(--t)] min-[768px]:mx-6 min-[768px]:rounded-[2.5rem]" style={{ "--c": s.cover.color, "--t": s.cover.tint } as React.CSSProperties}>
        <Breadcrumbs
          items={[
            { href: "/interview/", label: "インタビュー" },
            ...(theme ? [{ href: `/theme/${theme.slug}/`, label: theme.label }] : []),
            { href: `/interview/${s.slug}/`, label: `${s.owner.name}さんと${petsLabel(s)}` },
          ]}
        />
        <header className="container-page grid items-center gap-x-12 gap-y-8 pt-8 pb-12 min-[900px]:grid-cols-12 min-[900px]:pt-12 min-[900px]:pb-16">
          <div className="relative min-[900px]:col-span-5">
            <div className="pop-scale relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-paper min-[900px]:aspect-[4/5] min-[900px]:rounded-[2.5rem]">
              <Image src={s.photo.src} alt={s.photo.alt} fill priority sizes="(min-width: 900px) 40vw, 100vw" className="object-cover" style={{ objectPosition: s.iconPosition }} />
            </div>
          </div>
          <div className="min-[900px]:col-span-7">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <ThemeChips slugs={s.themes} className="[&_.chip]:bg-paper" />
              <ReadTime minutes={s.minutes} />
            </div>
            <p aria-hidden="true" className="mt-5 flex flex-wrap items-baseline gap-x-4 text-[var(--c)]">
              <span className="font-display text-[0.8125rem] font-extrabold tracking-[0.2em]">No.{no2(no)} — INTERVIEW</span>
              <span className="font-script -rotate-2 text-[1.75rem] leading-none min-[768px]:text-[2rem]">{s.cover.en}</span>
            </p>
            <h1 className="mt-4">
              <span className="bubble pop-scale block px-7 py-6 text-[clamp(1.5rem,1.15rem+1.6vw,2.375rem)] leading-[1.6] font-extrabold [text-wrap:balance] min-[768px]:px-9 min-[768px]:py-8" style={{ "--i": 1 } as React.CSSProperties}>
                「{s.catchphrase}」
              </span>
              <span className="mt-8 block pl-3 text-[1.125rem] font-bold">
                <Byline s={s} />
                <span className="sr-only">のインタビュー</span>
              </span>
            </h1>
            <p className="pl-3 text-[0.8125rem] text-sub">
              {s.owner.area}／{s.owner.household}
            </p>
            <p className="mt-6 pl-3 text-[0.9375rem] leading-[2.05]">{s.lead}</p>
            <p className="mt-6 pl-3 text-[0.75rem] text-sub">
              取材日 <time dateTime={isoDate(s.interviewedAt)}>{formatDate(s.interviewedAt)}</time>／聞き手 {s.interviewer}
              {s.photographer && `／撮影 ${s.photographer}`}／最終更新日 {formatDate(s.updatedAt ?? s.publishedAt)}
            </p>
          </div>
        </header>
      </section>

      <article aria-label={`${s.owner.name}さんのインタビューの本文`} className="container-page">
        <div className="mx-auto mt-8 max-w-[46rem] min-[768px]:mt-12">
          {/* この話に出てくる子 */}
          <section aria-labelledby="pets" className="card p-6 min-[768px]:p-8">
            <h2 id="pets" className="text-[0.8125rem] font-bold text-sub">
              この話に出てくる子
            </h2>
            <ul className={`mt-5 grid gap-x-8 gap-y-8 ${s.pets.length > 1 ? "min-[640px]:grid-cols-2" : ""}`}>
              {s.pets.map((p, n) => {
                const age = petAge(p, s.interviewedAt);
                const together = togetherSpan(p, s.interviewedAt);
                return (
                  <li key={p.name} className={s.pets.length === 1 ? "min-[640px]:flex min-[640px]:items-start min-[640px]:gap-7" : ""}>
                    <div className="flex items-center gap-4 min-[640px]:shrink-0">
                      {s.pets.length === 1 ? (
                        <PetIcon of={s} className="w-20 aspect-[4/5] !rounded-[1.25rem] min-[640px]:w-28" sizes="224px" />
                      ) : (
                        <span aria-hidden="true" className="num flex size-9 shrink-0 items-center justify-center rounded-full bg-yellow text-[0.875rem]">
                          {n + 1}
                        </span>
                      )}
                      <p className={`leading-[1.5] ${s.pets.length === 1 ? "min-[640px]:hidden" : ""}`}>
                        <span className="block text-[1.25rem] font-extrabold">{petName(p)}</span>
                        <span className="text-[0.8125rem] text-sub">{p.breed}</span>
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      {s.pets.length === 1 && (
                        <p className="hidden leading-[1.5] min-[640px]:block">
                          <span className="block text-[1.375rem] font-extrabold">{petName(p)}</span>
                          <span className="text-[0.8125rem] text-sub">{p.breed}</span>
                        </p>
                      )}
                      <dl className="mt-4 space-y-2 text-[0.875rem] leading-[1.8]">
                        <Row label={animalOf(p.kind)?.label ?? ""}>
                          {[p.sex === "male" ? "男の子" : p.sex === "female" ? "女の子" : null, age && (p.passed ? `${age}で見送り` : age)].filter(Boolean).join("・")}
                        </Row>
                        <Row label="家に来た日">
                          {formatYm(p.joined)}・{p.from}
                        </Row>
                        {together && <Row label={p.passed ? "暮らした時間" : "暮らして"}>{p.passed ? `${together}（${formatYm(p.passed)}に見送り）` : together}</Row>}
                        {p.likes && <Row label="好きなもの">{p.likes}</Row>}
                        {p.dislikes && <Row label="苦手なもの">{p.dislikes}</Row>}
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <SampleNote className="mt-5" />

          <nav aria-labelledby="toc" className="card mt-5 p-6 min-[768px]:p-8">
            <p id="toc" className="text-[0.8125rem] font-bold text-sub">
              この記事の目次
            </p>
            <ol className="phrase mt-4 space-y-2.5 [&_li]:[word-break:inherit]">
              {chapters.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="flex items-baseline gap-4 font-bold hover:underline hover:decoration-lilac hover:decoration-2">
                    <span className="num w-4 shrink-0">{c.no}</span>
                    {c.title}
                  </a>
                </li>
              ))}
              {s.afterword && (
                <li>
                  <a href="#afterword" className="flex items-baseline gap-4 font-bold hover:underline hover:decoration-lilac hover:decoration-2">
                    <span aria-hidden="true" className="w-4 shrink-0">
                      ＋
                    </span>
                    取材を終えて
                  </a>
                </li>
              )}
            </ol>
          </nav>

          <div id="body" className="interview mt-14 min-[768px]:mt-20">
            {body}
          </div>
          <div className="clear-both" />

          {s.afterword && (
            <section aria-labelledby="afterword" className="mt-16 scroll-mt-24 border-t-2 border-dashed border-line pt-10">
              <h2 id="afterword" className="text-[1.125rem]">
                取材を終えて
              </h2>
              <p className="mt-4 text-[0.9375rem] leading-[2.1]">{s.afterword}</p>
              <p className="mt-3 text-right text-[0.8125rem] text-sub">聞き手 {s.interviewer}</p>
            </section>
          )}

          <footer className="mt-10 space-y-1.5 text-[0.6875rem] leading-relaxed text-sub">
            <p>この記事は、飼い主さん個人の経験を聞いて書いたものです。飼い方や健康についての助言ではありません。</p>
            <p>体調や行動で気になることがあるときは、かかりつけの動物病院や専門家に相談してください。</p>
          </footer>

          {(newer || older) && (
            <nav aria-label="前後のインタビュー" className="mt-14 grid gap-4 min-[640px]:grid-cols-2">
              {[
                { s: older, label: "ひとつ前の話" },
                { s: newer, label: "つぎの話" },
              ].map(({ s: o, label }) =>
                o ? (
                  <Link key={label} href={`/interview/${o.slug}/`} className="card group flex items-center gap-4 p-5 transition-[translate] duration-300 hover:-translate-y-1">
                    <PetIcon of={o} className="size-14" />
                    <span className="min-w-0">
                      <span className="block text-[0.75rem] font-bold text-sub">{label}</span>
                      <span className="phrase mt-0.5 line-clamp-2 text-[0.9375rem] leading-[1.6] font-bold group-hover:underline group-hover:decoration-lilac group-hover:decoration-2">「{o.catchphrase}」</span>
                    </span>
                  </Link>
                ) : (
                  <span key={label} className="hidden min-[640px]:block" />
                ),
              )}
            </nav>
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related" className="container-page pt-20 min-[768px]:pt-28">
          <p aria-hidden="true" className="label mb-2">
            More interviews
          </p>
          <h2 id="related" className="section-title mt-2">
            ほかの人の、うちの子の話
          </h2>
          <div className="mt-8">
            <InterviewGrid items={related} />
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `「${s.catchphrase}」${s.owner.name}さんと${petsLabel(s)}のインタビュー`,
          description: s.lead,
          datePublished: s.publishedAt.toISOString(),
          dateModified: (s.updatedAt ?? s.publishedAt).toISOString(),
          image: `${SITE.url}${s.photo.src}`,
          inLanguage: "ja",
          articleSection: s.themes.map((t) => themeOf(t)?.label),
          author: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
          publisher: { "@type": "Organization", name: SITE.name, url: `${SITE.url}/` },
          mainEntityOfPage: `${SITE.url}/interview/${s.slug}/`,
        }}
      />
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-3">
      <dt className="font-bold text-sub">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
