import { Caveat, LINE_Seed_JP, Rubik } from "next/font/google";

// 基本は LINE Seed JP ひとつで組む。丸みのある幾何学的なゴシックで、和文も欧文も数字も同じ表情になる。
// 見出しとロゴは 800、強調は 700、本文は 400
export const sans = LINE_Seed_JP({
  weight: ["400", "700", "800"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-sans-jp",
});

// インタビューの表紙（components/Cover.tsx）と、大きな欧文の見出しにだけ使う2つ。
// 手書きの欧文（Komugi's story）と、太くて丸い欧文（INTERVIEWS・No.06）
export const script = Caveat({ weight: ["700"], subsets: ["latin"], display: "swap", variable: "--font-script" });
export const display = Rubik({ weight: ["800", "900"], subsets: ["latin"], display: "swap", variable: "--font-display" });
