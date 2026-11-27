/**
 * コンテンツを読む唯一の入口。ページはここの関数だけを使う。
 * ヘッドレス CMS に移るときは、このファイルの中身（読み込み元）だけを差し替える。
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { z } from "zod";
import { ANIMALS, THEMES, type AnimalSlug, type ThemeSlug } from "@/data/vocab";
import { span, toYm } from "@/lib/format";
import { InterviewSchema, type Interview, type Pet } from "@/lib/schema";

const CONTENT_DIR = path.join(process.cwd(), "content", "interview");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const CHAPTER = /^##\s+(.+)$/gm;
/** 写真がまだ届いていない原稿を、開発中に確かめるとき用（SKIP_PHOTO_CHECK=1 npm run dev）。ビルドでは使わない */
const skipPhotoCheck = process.env.SKIP_PHOTO_CHECK === "1" && process.env.NODE_ENV !== "production";

export type InterviewEntry = Interview & {
  body: string;
  file: string;
  /** 章の見出し（本文の ## ） */
  chapters: string[];
  /** 読むのにかかる時間の目安（分） */
  minutes: number;
};

let cache: InterviewEntry[] | null = null;

function formatIssues(rel: string, error: z.ZodError) {
  return `${rel}\n${error.issues.map((i) => `  - ${i.path.join(".") || "(全体)"}: ${i.message}`).join("\n")}`;
}

/** 本文の文字数（タグと記号を除く）から、1分に400字として読む時間を出す */
function minutesOf(body: string) {
  const chars = body.replace(/<[^>]+>/g, "").replace(/[#\s]/g, "").length;
  return Math.max(1, Math.round(chars / 400));
}

/** 全コンテンツを読み、検証する。1件でも不正があれば全件まとめて例外にする */
export function loadContent(): InterviewEntry[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const errors: string[] = [];
  const items: InterviewEntry[] = [];
  const files = fs.existsSync(CONTENT_DIR) ? fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".mdx") && !f.startsWith("_")) : [];

  for (const name of files) {
    const file = path.join(CONTENT_DIR, name);
    const rel = path.relative(process.cwd(), file);
    const { data, content } = matter(fs.readFileSync(file, "utf8"));
    const result = InterviewSchema.safeParse(data);
    if (!result.success) {
      errors.push(formatIssues(rel, result.error));
      continue;
    }
    const s = result.data;
    if (s.slug !== path.basename(file, ".mdx")) errors.push(`${rel}\n  - slug とファイル名を一致させる`);
    if (!skipPhotoCheck && !fs.existsSync(path.join(PUBLIC_DIR, s.photo.src))) errors.push(`${rel}\n  - photo.src: public${s.photo.src} がない`);
    for (const m of content.matchAll(/<Photo[^>]*\ssrc="([^"]+)"/g)) {
      if (!skipPhotoCheck && !fs.existsSync(path.join(PUBLIC_DIR, m[1]))) errors.push(`${rel}\n  - 本文の写真: public${m[1]} がない`);
    }
    const chapters = [...content.matchAll(CHAPTER)].map((m) => m[1].trim());
    if (chapters.length === 0) errors.push(`${rel}\n  - 本文に章（## 見出し）を1つ以上書く`);
    items.push({ ...s, body: content, file, chapters, minutes: minutesOf(content) });
  }

  if (errors.length > 0) {
    throw new Error(`コンテンツの検証に失敗しました（${errors.length}件）\n\n${errors.join("\n\n")}`);
  }

  items.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime() || a.slug.localeCompare(b.slug));
  cache = items;
  return items;
}

const showDrafts = process.env.SHOW_DRAFTS === "1";

/** 公開中のインタビュー（新しい順） */
export function getAllInterviews(): InterviewEntry[] {
  return loadContent().filter((s) => showDrafts || !s.draft);
}

export function getInterview(slug: string) {
  return getAllInterviews().find((s) => s.slug === slug);
}

export function interviewsOfTheme(theme: ThemeSlug) {
  return getAllInterviews().filter((s) => s.themes.includes(theme));
}

export function interviewsOfAnimal(kind: AnimalSlug) {
  return getAllInterviews().filter((s) => s.pets.some((p) => p.kind === kind));
}

/** テーマごとの本数（インタビューのあるテーマだけ） */
export function getThemeIndex() {
  const all = getAllInterviews();
  return THEMES.map((t) => ({ ...t, count: all.filter((s) => s.themes.includes(t.slug)).length })).filter((t) => t.count > 0);
}

/** 動物の種類ごとの本数（インタビューのある種類だけ） */
export function getAnimalIndex() {
  const all = getAllInterviews();
  return ANIMALS.map((k) => ({ ...k, count: all.filter((s) => s.pets.some((p) => p.kind === k.slug)).length })).filter((k) => k.count > 0);
}

/* ---- 表示用の言い回し ---- */

/** 呼び名：名前＋くん／ちゃん（「こむぎちゃん」） */
export function petName(pet: Pick<Pet, "name" | "sex" | "suffix">) {
  return pet.name + (pet.suffix ?? (pet.sex === "male" ? "くん" : pet.sex === "female" ? "ちゃん" : ""));
}

/** 話に出てくる子たちの呼び名を並べる（「だいずくん・あずきちゃん・きなこちゃん」） */
export function petsLabel(s: Pick<Interview, "pets">) {
  return s.pets.map(petName).join("・");
}

/** 取材した日の年齢。見送った子は、そのときの年齢 */
export function petAge(pet: Pet, at: Date) {
  if (!pet.born) return undefined;
  const age = span(pet.born, pet.passed ?? toYm(at));
  if (!age) return undefined;
  return `${pet.bornApprox ? "推定" : ""}${age}`;
}

/** カードなどに添える1行（「雑種・推定4歳」「猫3匹」） */
export function petsSummary(s: Pick<Interview, "pets" | "interviewedAt">) {
  if (s.pets.length > 1) {
    const kinds = new Set(s.pets.map((p) => p.kind));
    const unit = kinds.size === 1 ? { dog: "犬", cat: "猫", other: "" }[s.pets[0].kind] : "";
    return `${unit}${s.pets.length}匹`;
  }
  const p = s.pets[0];
  const age = petAge(p, s.interviewedAt);
  return [p.breed, age && (p.passed ? `${age}で見送り` : age)].filter(Boolean).join("・");
}

/** いっしょに暮らした（暮らしている）長さ */
export function togetherSpan(pet: Pet, at: Date) {
  return span(pet.joined, pet.passed ?? toYm(at), "年");
}
