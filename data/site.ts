/** サイト名はここだけで決める。変えるときは NAME と NAME_EN を直せば全ページに反映される */
const NAME = "はなしっぽ";
/** ロゴに小さく添えるローマ字 */
const NAME_EN = "hanashippo";
const KIND = "飼い主インタビューメディア";

export const SITE = {
  name: NAME,
  nameEn: NAME_EN,
  /** title の末尾などに添える種別 */
  kind: KIND,
  /** ロゴの横に添える、何のメディアかの一言 */
  descriptor: "飼い主さんのインタビューメディア",
  /** トップの見出し。OGP でも使う。コンセプトの言葉は入れず、何のメディアかをそのまま言う */
  tagline: ["飼い主さんに、", "インタビュー！"],
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://hanashippo.example").replace(/\/$/, ""),
  /** トップの title。ほかのページは titleSuffix を付ける */
  defaultTitle: `${NAME}｜うちの子の話をじっくり聞く${KIND}`,
  titleSuffix: `｜${NAME} ${KIND}`,
  description:
    "はなしっぽは、ペットと暮らす人に、うちの子の話をじっくり聞くインタビューメディアです。出会った日のこと、好きなところ、いまの暮らし。その話を、本人の言葉のまま届けます。",
  /** 「話を聞かせてください」の窓口。公開前に、専用の応募フォームに差し替える */
  entryFormUrl: "https://0450.co.jp/contact",
  /** お問い合わせの窓口（運営会社のフォーム） */
  contactUrl: "https://0450.co.jp/contact",
  /** 載っているインタビューが掲載イメージ（ダミー）のあいだは true。robots.txt で全面ブロックする */
  isDummyContent: true,
} as const;

/**
 * 姉妹サイト。color は、カードに触れたときに変わるそのサイトの色。
 * url が空のものは「準備中」として、リンクにしないで出す。
 */
export const SISTERS: { name: string; kana?: string; descriptor: string; lead: string; cta: string; url: string; color: string }[] = [
  {
    name: "tocotoco",
    kana: "とことこ",
    descriptor: "トリマーのインタビューメディア",
    lead: "うちの子をあずけるのは、どんな人だろう。トリマーさん本人に話を聞いています。",
    cta: "トリマーさんの話を読む",
    url: "https://media.raxus.inc/tocotoco/",
    color: "#6fd3c1",
  },
  {
    name: "あしあと",
    descriptor: "うちの子の記録をシェアするメディア",
    lead: "さんぽ、ごはん、ねがお。うちの子の写真とひとことが、1枚ずつ重なっていきます。",
    cta: "みんなのあしあとを見る",
    url: "", // 公開されたら URL を入れる
    color: "#ff9f85",
  },
];

/** 一覧の1ページに並べるインタビューの数 */
export const PAGE_SIZE = 24;
