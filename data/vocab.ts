/** インタビューのテーマ。増やすときはここに足す（slug は URL に使う） */
export const THEMES = [
  { slug: "deai", label: "出会い・お迎え", lead: "この子に決めた日のこと、家に来た最初の夜のこと。" },
  { slug: "hajimete", label: "はじめて迎える", lead: "何も分からなかったころに、困ったこと、助けられたこと。" },
  { slug: "hogo", label: "保護犬・保護猫", lead: "譲渡の日から、家族になるまでにかかった時間の話。" },
  { slug: "rusuban", label: "共働き・るすばん", lead: "家を空ける時間と、どう折り合いをつけているか。" },
  { slug: "tatou", label: "多頭ぐらし", lead: "ふたりめ、さんにんめを迎えて、変わったこと。" },
  { slug: "hitori", label: "ひとり暮らし", lead: "ひとりと1匹の、毎日の回しかた。" },
  { slug: "kazoku", label: "子どもと・家族と", lead: "家族のなかに、その子がいるということ。" },
  { slug: "tsuin", label: "病気・通院", lead: "体調をくずした日のこと、病院とのつきあいかた。" },
  { slug: "senior", label: "シニア期", lead: "年をとったうちの子と、いまの暮らし。" },
  { slug: "miokuri", label: "見送る", lead: "お別れのこと、そのあとの毎日のこと。" },
] as const;

export type ThemeSlug = (typeof THEMES)[number]["slug"];
export const THEME_SLUGS = THEMES.map((t) => t.slug) as [ThemeSlug, ...ThemeSlug[]];
export const themeOf = (slug: string) => THEMES.find((t) => t.slug === slug);

/** 動物の種類 */
export const ANIMALS = [
  { slug: "dog", label: "いぬ", lead: "犬と暮らす人に聞いた話。" },
  { slug: "cat", label: "ねこ", lead: "猫と暮らす人に聞いた話。" },
  { slug: "other", label: "ちいさな家族", lead: "うさぎ、鳥、ハムスター。ちいさな家族と暮らす人に聞いた話。" },
] as const;

export type AnimalSlug = (typeof ANIMALS)[number]["slug"];
export const ANIMAL_SLUGS = ANIMALS.map((k) => k.slug) as [AnimalSlug, ...AnimalSlug[]];
export const animalOf = (slug: string) => ANIMALS.find((k) => k.slug === slug);
