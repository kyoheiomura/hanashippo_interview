/**
 * 原稿の検査（npm run lint:content。npm run build の最初にも走る）
 *   1. スキーマ（Zod）と参照（写真・slug・章）の検証 … lib/content.ts の loadContent をそのまま使う
 *   2. 気をつける言葉（data/ng-words.ts）… error があれば終了コード 1、warn は編集者が確認する
 */
import fs from "node:fs";
import path from "node:path";
import { NG_RULES } from "../data/ng-words";
import { loadContent } from "../lib/content";

type Finding = { level: "error" | "warn"; file: string; line: number; message: string };
const findings: Finding[] = [];

let items: ReturnType<typeof loadContent>;
try {
  items = loadContent();
} catch (e) {
  console.error(`\n✖ ${(e as Error).message}\n`);
  process.exit(1);
}

const allowedOn = (lines: string[], i: number) => [lines[i], lines[i - 1]].map((l) => l?.match(/ng-ok:\s*(\S+)/)?.[1]).filter((w): w is string => Boolean(w));

for (const s of items) {
  const lines = fs.readFileSync(s.file, "utf8").split("\n");
  lines.forEach((raw, i) => {
    if (/^\s*#|^\s*\{\/\*.*\*\/\}\s*$/.test(raw)) return;
    const line = raw.replace(/https?:\/\/\S+|\/images\/\S+/g, "");
    const allowed = allowedOn(lines, i);
    for (const rule of NG_RULES) {
      const m = line.match(rule.pattern);
      if (!m || allowed.some((w) => m[0].includes(w) || w.includes(m[0]))) continue;
      findings.push({ level: rule.level, file: path.relative(process.cwd(), s.file), line: i + 1, message: `「${m[0]}」[${rule.category}] ${rule.hint}` });
    }
  });
}

const errors = findings.filter((f) => f.level === "error");
const warns = findings.filter((f) => f.level === "warn");
for (const f of [...errors, ...warns]) console.log(`${f.level === "error" ? "✖" : "△"} ${f.file}:${f.line} ${f.message}`);
console.log(`\n原稿 ${items.length}本／error ${errors.length}件／warn ${warns.length}件`);
if (errors.length > 0) process.exit(1);
