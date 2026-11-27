/**
 * 一覧やカードに渡す、インタビューの要約。文字と数字だけにして、ブラウザ側の部品（検索・本棚）にもそのまま渡せるようにする。
 */
import { themeOf, type AnimalSlug } from "@/data/vocab";
import { getAllInterviews, petsLabel, petsSummary, type InterviewEntry } from "@/lib/content";
import type { CoverData } from "@/lib/schema";

export type StorySummary = {
  slug: string;
  /** 通し番号（古い順に 1, 2, 3 …。載せた順なので、あとから変わらない） */
  no: number;
  catchphrase: string;
  owner: string;
  area: string;
  pets: string;
  petsNote: string;
  kinds: AnimalSlug[];
  themes: { slug: string; label: string }[];
  minutes: number;
  chapters: string[];
  lead: string;
  cover: CoverData;
  /** 表紙に使う写真。1枚目が顔写真、2枚目からは本文の写真 */
  photos: string[];
  photoAlt: string;
  iconPosition?: string;
  iconZoom?: number;
  photo: { src: string };
  /** 検索で引っかける言葉をつなげたもの */
  search: string;
};

export function toSummary(s: InterviewEntry): StorySummary {
  const all = getAllInterviews();
  const themes = s.themes.map((t) => ({ slug: t, label: themeOf(t)?.label ?? t }));
  const inBody = [...s.body.matchAll(/<Photo[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
  return {
    slug: s.slug,
    no: all.length - all.findIndex((o) => o.slug === s.slug),
    catchphrase: s.catchphrase,
    owner: s.owner.name,
    area: s.owner.area,
    pets: petsLabel(s),
    petsNote: petsSummary(s),
    kinds: [...new Set(s.pets.map((p) => p.kind))],
    themes,
    minutes: s.minutes,
    chapters: s.chapters,
    lead: s.lead,
    cover: s.cover,
    photos: [s.photo.src, ...inBody],
    photoAlt: s.photo.alt,
    iconPosition: s.iconPosition,
    iconZoom: s.iconZoom,
    photo: { src: s.photo.src },
    search: [s.owner.name, s.owner.area, s.owner.household, ...s.pets.flatMap((p) => [p.name, p.breed]), ...themes.map((t) => t.label), s.catchphrase, s.cover.kicker, ...s.chapters].join(" ").toLowerCase(),
  };
}
