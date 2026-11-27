import { z } from "zod";
import { ANIMAL_SLUGS, THEME_SLUGS } from "@/data/vocab";

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "半角英小文字・数字・ハイフンで書く（例: komugi）");
const text = (max: number) => z.string().trim().min(1, "空にしない").max(max, `${max}字以内で書く`);
const ym = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "YYYY-MM で書く");

export const PhotoSchema = z.object({
  src: z.string().startsWith("/images/", "public/images/ 以下のパスを書く"),
  alt: z.string().min(10, "写真の内容が分かる alt を10字以上で書く"),
});

/** 話に出てくる子。多頭ぐらしのときは複数書く（1匹目が写真の主役） */
export const PetSchema = z
  .object({
    name: text(12),
    /** 呼び名のうしろ。省くと sex から「くん／ちゃん」を付ける */
    suffix: z.enum(["くん", "ちゃん", "さん", ""]).optional(),
    sex: z.enum(["male", "female"]).optional(),
    kind: z.enum(ANIMAL_SLUGS),
    /** 柴犬、三毛猫、ホーランドロップ（うさぎ）など */
    breed: text(24),
    /** 生まれた年月。推定のときは bornApprox を true に */
    born: ym.optional(),
    bornApprox: z.boolean().default(false),
    /** 家に来た年月 */
    joined: ym,
    /** どこから来たか（ひとことで）。「保護団体の譲渡会から」など */
    from: text(30),
    /** 見送った年月（いま一緒に暮らしている子には書かない） */
    passed: ym.optional(),
    likes: text(40).optional(),
    dislikes: text(40).optional(),
  })
  .strict();

/**
 * 表紙（一覧やトップに出る、その話だけのデザイン）。色・組み方・言葉を、1本ずつ決める。
 * 写真は、顔写真と本文の写真が自動で使われる。
 */
export const CoverSchema = z
  .object({
    /** その話の色（帯・強調・スタンプ）。白い文字をのせるので、濃いめの色にする */
    color: z.string().regex(/^#[0-9a-f]{6}$/i, "#rrggbb で書く"),
    /** 表紙の地の色（うすい色） */
    tint: z.string().regex(/^#[0-9a-f]{6}$/i, "#rrggbb で書く"),
    /** 組み方。collage＝写真3枚を重ねる／arch＝アーチ型の写真／panel＝色の面に白い文字 */
    layout: z.enum(["collage", "arch", "panel"]),
    /** 手書きの欧文（Komugi's story） */
    en: text(28),
    /** 上に小さく入れるひとこと（保護犬を迎えて2年） */
    kicker: text(16),
    /** 大きく組む言葉。1行ずつ書く（2〜3行）。*で囲んだところが強調になる（"*半年*かかりました。"） */
    lines: z.array(text(16)).min(2).max(3),
    /** その下に小さく入れる説明（2行まで） */
    sub: text(44),
    /** 丸いスタンプの言葉（英数字。"SINCE 2024"） */
    stamp: text(14),
  })
  .strict();

export const InterviewSchema = z
  .object({
    slug,
    /** 記事の顔になる、本人の一言（かぎかっこは付けない） */
    catchphrase: text(32),
    /** 飼い主さん。載せるのはニックネームと、都道府県・家族のかたちまで */
    owner: z
      .object({
        name: text(16),
        area: text(12),
        household: text(30),
      })
      .strict(),
    pets: z.array(PetSchema).min(1, "話に出てくる子を1匹以上書く").max(6),
    photo: PhotoSchema,
    cover: CoverSchema,
    /** 写真のなかで、うちの子の顔がある位置（CSS の object-position。例 "68% 30%"）。カードと丸いアイコンの切り抜きに使う。省くと中央 */
    iconPosition: z.string().regex(/^\d{1,3}% \d{1,3}%$/, '"68% 30%" のように書く').optional(),
    /** 丸いアイコンで、顔にどれだけ寄るか（1 = 寄らない）。省くと 1 */
    iconZoom: z.number().min(1).max(3).optional(),
    /** 記事の冒頭に置く導入文。編集部の言葉で書く */
    lead: text(400),
    /** トップの「飼い主さんのことば」に出す、本文から抜き出した一文（かぎかっこは付けない） */
    hook: text(80),
    themes: z.array(z.enum(THEME_SLUGS)).min(1).max(3),
    /** 取材を終えて（聞き手のあとがき） */
    afterword: text(320).optional(),
    interviewedAt: z.coerce.date(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    interviewer: text(30),
    photographer: text(30).optional(),
    draft: z.boolean().default(false),
  })
  .strict()
  .superRefine((s, ctx) => {
    if (s.publishedAt < s.interviewedAt) {
      ctx.addIssue({ code: "custom", path: ["publishedAt"], message: "取材日より前になっている" });
    }
  });

export type Pet = z.infer<typeof PetSchema>;
export type CoverData = z.infer<typeof CoverSchema>;
export type Interview = z.infer<typeof InterviewSchema>;
