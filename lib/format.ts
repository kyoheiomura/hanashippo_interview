/** 日付は日本時間でそろえる（frontmatter の日付は UTC の 0 時として読まれる） */
const parts = (d: Date) => ({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() });

/** 2026年11月24日 */
export function formatDate(date: Date) {
  const { y, m, d } = parts(date);
  return `${y}年${m}月${d}日`;
}

/** 2026.11.24（カードの日付） */
export function formatStamp(date: Date) {
  const { y, m, d } = parts(date);
  return `${y}.${m}.${d}`;
}

/** <time datetime> 用 */
export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** "2022-05" → 2022年5月 */
export function formatYm(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return `${y}年${m}月`;
}

const monthsBetween = (from: string, to: string) => {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
};

/** 年月の差を「3歳」「8か月」のように書く */
export function span(from: string, to: string, unit: "歳" | "年" = "歳") {
  const months = monthsBetween(from, to);
  if (months < 0) return undefined;
  return months < 12 ? `${months}か月` : `${Math.floor(months / 12)}${unit}`;
}

/** Date → "YYYY-MM" */
export function toYm(date: Date) {
  return date.toISOString().slice(0, 7);
}

/** 通し番号を2けたで（6 → "06"） */
export const no2 = (n: number) => String(n).padStart(2, "0");
