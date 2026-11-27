"use client";

/**
 * トップの最初の画面「さんぽ」。画面いっぱいの景色のなかを、飼い主さんとうちの子が歩く。
 * - スクロールすると歩きだし、景色が流れていく。
 *   春の朝の住宅街 → 夏の昼の海辺 → 秋の夕方の都心 → 冬の夜の街（→ 雪の住宅街）。
 *   空・山・地面の色、太陽の位置、舞うもの（花びら・光・落ち葉・雪）、飼い主さんの服も、季節に合わせて変わる。
 * - とちゅうで立ち止まると、新しいインタビューの表紙がふきだしで大きく出る。またスクロールすると歩きだす。
 * - 動きを減らす設定のとき・JS が動かないときは、歩かせずに、見出しと表紙を上から順に並べる（globals.css の .walk）。
 * 見出しや表紙はサーバー側で描いたものを受けとり、ここでは「いまどこを歩いているか」だけを決める。
 */
import { useEffect, useRef, type ReactNode } from "react";

/** 歩きはじめの位置と、歩く道のり（景色1枚 = 1）。景色は5枚 */
const X0 = 0.1;
const TOTAL = 3.65;
/** 景色1枚ぶん歩くのに使うスクロール量と、立ち止まっているあいだのスクロール量（画面の高さを100とする） */
const PER_X = 150;
const HOLD = 75;

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
/** 季節ごとの色と、太陽（月）の位置。上から 春の朝・夏の昼・秋の夕方・冬の夜 */
const SEASONS = [
  { sky1: "#f6c9dd", sky2: "#fbe3e0", sky3: "#fff4e4", far: "#e8cbe6", near: "#d9b7dc", hill: "#b7dba6", path: "#f4e8d2", grass: "#9ccf8d", sun: "#fff3b5", cloud: "#ffffff", wear: "#ffe45e", sx: 84, sy: 46, ss: 9 },
  { sky1: "#4fb3ec", sky2: "#9bd8f1", sky3: "#e4f7ee", far: "#a4d6e8", near: "#72c2c4", hill: "#56b885", path: "#f6ebc8", grass: "#3fa878", sun: "#fffdf0", cloud: "#ffffff", wear: "#fdfdfb", sx: 86, sy: 12, ss: 10 },
  { sky1: "#6d57a6", sky2: "#f0876a", sky3: "#ffd58e", far: "#e39a6a", near: "#c4623f", hill: "#e0933f", path: "#e9dccb", grass: "#c7a98a", sun: "#ffb46b", cloud: "#ffd9c2", wear: "#b9a7f3", sx: 30, sy: 50, ss: 15 },
  { sky1: "#0f1436", sky2: "#232e68", sky3: "#55619f", far: "#2e3970", near: "#27305f", hill: "#3a4680", path: "#eef2fb", grass: "#d5def2", sun: "#fff8d6", cloud: "#4b578f", wear: "#dc5a4b", sx: 80, sy: 8, ss: 6 },
].map((s) => ({ ...s, rgb: Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v === "string").map(([k, v]) => [k, hex(v as string)])) as Record<string, RGB> }));
const COLOR_KEYS = ["sky1", "sky2", "sky3", "far", "near", "hill", "path", "grass", "sun", "cloud", "wear"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function WalkHero({ intro, stops }: { /** 見出し・説明・ボタン */ intro: ReactNode; /** 立ち止まるところに出すもの（新しいインタビューの表紙など） */ stops: ReactNode[] }) {
  const root = useRef<HTMLElement>(null);
  const n = stops.length;
  // 立ち止まる場所。3つまでは 夏・秋・冬 の入り口（画面にひとつの季節だけが入る位置）。それより多いときは道のりを等分する
  const xs = [X0, ...stops.map((_, i) => (n <= 3 ? i + 1.04 : X0 + ((i + 1) * TOTAL) / (n + 1))), X0 + TOTAL];
  const key = xs.join(",");
  const len = TOTAL * PER_X + n * HOLD;
  const xMax = X0 + TOTAL;

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = el.querySelector<HTMLElement>(".walk-stage")!;
    const introEl = el.querySelector<HTMLElement>(".walk-intro")!;
    const panels = [...el.querySelectorAll<HTMLElement>(".walk-stop")];
    const swings = [...el.querySelectorAll<SVGElement>("[data-swing],[data-bend]")].map((g) => {
      const bend = g.dataset.bend !== undefined;
      const [amp, off, speed = 1] = (g.dataset.bend ?? g.dataset.swing)!.split(",").map(Number);
      return { g, amp, off, speed, bend, pivot: g.dataset.pivot! };
    });
    const bobs = [...el.querySelectorAll<SVGElement>("[data-bob]")].map((g) => ({ g, amp: Number(g.dataset.bob) }));
    const steps = el.querySelector<HTMLElement>(".walk-steps-num");
    const hint = el.querySelector<HTMLElement>(".walk-hint");
    const hintText = el.querySelector<HTMLElement>(".walk-hint-text");
    let raf = 0;
    let cur = -1;

    const show = (p: HTMLElement, v: number, grow: boolean) => {
      p.style.opacity = String(clamp(v * 1.5));
      p.style.visibility = v < 0.01 ? "hidden" : "visible";
      p.style.pointerEvents = v > 0.6 ? "auto" : "none";
      p.style.transform = grow ? `translate3d(${(v - 1) * 10}%, ${(1 - v) * 18}%, 0) scale(${0.4 + 0.6 * easeOut(v)}) rotate(${(v - 1) * 5}deg)` : `translate3d(0, ${(v - 1) * 32}px, 0)`;
    };

    const target = () => {
      const total = el.offsetHeight - stage.offsetHeight;
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      return total > 0 ? (clamp(top - el.getBoundingClientRect().top, 0, total) / total) * len : 0;
    };

    const render = (u: number) => {
      const pts = key.split(",").map(Number);
      let x = X0;
      let moving = 0;
      let holding = false;
      const vis = panels.map(() => 0);
      let introVis = 1;
      let start = 0;
      for (let i = 0; i <= n; i++) {
        const walkX = pts[i + 1] - pts[i];
        const walk = walkX * PER_X;
        const f = clamp((u - start) / walk);
        x += ease(f) * walkX;
        if (i === 0 && u >= walk) introVis = 0;
        if (u >= start && u < start + walk) {
          moving = Math.min(1, f / 0.05, (1 - f) / 0.05);
          if (i === 0) introVis = 1 - clamp(f / 0.18);
          if (i > 0) vis[i - 1] = 1 - clamp(f / 0.18);
          if (i < n) vis[i] = clamp((f - 0.8) / 0.2);
        } else if (u >= start + walk && u < start + walk + HOLD && i < n) {
          vis[i] = 1;
          holding = true;
        }
        start += walk + HOLD;
      }
      if (u >= len) moving = 0;

      const css = stage.style;
      css.setProperty("--x", x.toFixed(4));
      show(introEl, introVis, false);
      panels.forEach((p, i) => show(p, vis[i], true));

      // 季節：景色の変わり目が歩くふたりの前に来るころに、色をつぎの季節へ寄せていく
      const q = x + 0.42;
      const k = Math.floor(q);
      const sf = Math.min(3, k === 0 ? 0 : k - 1 + ease(clamp((q - k) / 0.5)));
      const a = SEASONS[Math.floor(sf)];
      const b = SEASONS[Math.min(3, Math.floor(sf) + 1)];
      const t = sf - Math.floor(sf);
      for (const key of COLOR_KEYS) css.setProperty(`--${key}`, `rgb(${a.rgb[key].map((v, c) => Math.round(mix(v, b.rgb[key][c], t))).join(" ")})`);
      css.setProperty("--sx", `${mix(a.sx, b.sx, t).toFixed(2)}%`);
      css.setProperty("--sy", `${mix(a.sy, b.sy, t).toFixed(2)}%`);
      css.setProperty("--ss", `${mix(a.ss, b.ss, t).toFixed(2)}rem`);
      css.setProperty("--night", clamp(sf - 2).toFixed(3));
      css.setProperty("--hat", clamp(1 - Math.abs(sf - 1) * 2.5).toFixed(3));
      css.setProperty("--scarf", clamp((sf - 2.6) * 2.5).toFixed(3));
      stage.dataset.season = String(Math.round(sf));

      // 歩く：進んだ距離で足の角度を決める（戻ると、うしろ向きに歩く）
      const ph = x * 70;
      for (const { g, amp, off, speed, bend, pivot } of swings) {
        const s = Math.sin(ph * speed + off);
        g.setAttribute("transform", `rotate(${((bend ? Math.max(0, s) : s) * amp * moving).toFixed(2)} ${pivot})`);
      }
      for (const { g, amp } of bobs) g.setAttribute("transform", `translate(0 ${(-Math.abs(Math.sin(ph)) * amp * moving).toFixed(2)})`);
      if (steps) steps.textContent = Math.round((x - X0) * 1800).toLocaleString("ja-JP");
      if (hint && hintText) {
        const first = u < 1;
        hint.style.opacity = first || holding ? "1" : "0";
        hintText.textContent = first ? "スクロールで、さんぽに出発" : "スクロールで、また歩きだす";
      }
    };

    // スクロールにすこし遅れてついていく（かくかくしないように）
    const tick = () => {
      raf = 0;
      const to = target();
      cur = cur < 0 || Math.abs(to - cur) < 0.05 ? to : cur + (to - cur) * 0.16;
      render(cur);
      if (cur !== to) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [n, len, key]);

  const backs = [<SpringBack key="0" />, <SummerBack key="1" />, <AutumnBack key="2" />, <WinterBack key="3" />, <WinterBack key="4" />];
  const zones = [<Spring key="0" />, <Summer key="1" />, <Autumn key="2" />, <Winter key="3" />, <WinterTown key="4" />];

  return (
    <section ref={root} aria-labelledby="hero-title" className="walk" style={{ "--len": len.toFixed(1), "--xmax": xMax.toFixed(2) } as React.CSSProperties}>
      <div className="walk-stage" data-season="0">
        <div aria-hidden="true" className="walk-sky">
          <div className="walk-stars" />
          <div className="walk-sun" />
          <div className="walk-clouds" />
          <div className="walk-far" />
          <div className="walk-near" />
          {/* 花びら・光・落ち葉・雪。位置と速さは1つずつ変える */}
          <div className="walk-motes">
            {Array.from({ length: 26 }, (_, k) => (
              <i key={k} style={{ "--l": `${(k * 37 + 11) % 104}%`, "--t": `${(k * 23 + 5) % 70}%`, "--s": `${7 + (k % 5) * 1.6}s`, "--w": `${-k * 0.9}s`, "--d": `${0.34 + (k % 4) * 0.12}rem` } as React.CSSProperties} />
            ))}
          </div>
        </div>

        <div aria-hidden="true" className="walk-scene">
          <div className="walk-hill" />
          <div className="walk-row walk-back">
            {backs.map((z, k) => (
              <svg key={k} viewBox="0 0 1760 320" preserveAspectRatio="none">
                {z}
              </svg>
            ))}
          </div>
          <div className="walk-row walk-zones">
            {zones.map((z, k) => (
              <svg key={k} viewBox="0 0 2200 320" preserveAspectRatio="none">
                {z}
              </svg>
            ))}
          </div>
          <div className="walk-ground">
            <div className="walk-ground-tex" />
          </div>
          <Walkers />
          <div className="walk-row walk-front">
            {[0, 1, 2, 3, 3].map((s, k) => (
              <svg key={k} viewBox="0 0 5130 120" preserveAspectRatio="none">
                <Front season={s} />
              </svg>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="walk-grain" />

        <div className="walk-ui">
          <div className="walk-intro">{intro}</div>
          {stops.map((s, i) => (
            <div key={i} className="walk-stop">
              {s}
            </div>
          ))}
        </div>

        <p aria-hidden="true" className="walk-hint">
          <span className="walk-hint-mouse" />
          <span className="walk-hint-text">スクロールで、さんぽに出発</span>
        </p>
        <p aria-hidden="true" className="walk-steps">
          さんぽ <span className="walk-steps-num font-display">0</span> 歩
        </p>
      </div>
    </section>
  );
}

/* ================= 歩くふたり ================= */

const NAVY = "#35335f";
const SKIN = "#f3d2bd";

/** ひざで曲がる脚。もも → すね の順に回す */
function Leg({ x, off, color }: { x: number; off: number; color: string }) {
  return (
    <g data-swing={`-27,${off}`} data-pivot={`${x},128`}>
      <path d={`M${x} 128V162`} stroke={color} strokeWidth={14} strokeLinecap="round" />
      <g data-bend={`46,${off + 1.9}`} data-pivot={`${x},162`}>
        <path d={`M${x} 162V190`} stroke={color} strokeWidth={13} strokeLinecap="round" />
        <path d={`M${x - 7} 189h17c7 0 12 4 12 10H${x - 7}z`} fill="#fff" />
        <path d={`M${x - 7} 197h29v3H${x - 7}z`} fill="#c9c6d8" />
      </g>
    </g>
  );
}

function Walkers() {
  const SHIBA = "#eaa25a";
  const SHIBA_D = "#cf8846";
  const BELLY = "#fcefdc";
  const dogLeg = (x: number, off: number, color: string) => (
    <g data-swing={`25,${off},2`} data-pivot={`${x},160`}>
      <path d={`M${x} 160V192`} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <path d={`M${x - 5} 192h12v6H${x - 5}z`} fill={BELLY} />
    </g>
  );
  return (
    <svg viewBox="0 0 330 215" className="walk-walkers">
      <ellipse cx="96" cy="201" rx="36" ry="5" fill="#1c1c1a" opacity=".13" />
      <ellipse cx="262" cy="201" rx="44" ry="5" fill="#1c1c1a" opacity=".13" />
      <path d="M126 110Q190 158 258 141" fill="none" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />

      {/* 飼い主さん */}
      <g data-bob="3.5">
        <g data-swing="22,0" data-pivot="90,80" style={{ filter: "brightness(.86)" }}>
          <path d="M90 80V118" stroke="var(--wear)" strokeWidth={13} strokeLinecap="round" />
          <circle cx="90" cy="122" r="6" fill={SKIN} />
        </g>
        <Leg x={89} off={3.14} color="#2a284d" />
        <Leg x={95} off={0} color={NAVY} />
        <path d="M71 90c0-19 9-30 23-30s23 11 23 30v36c0 7-5 11-11 11H82c-6 0-11-4-11-11z" fill="var(--wear)" />
        <path d="M71 112h46v6H71z" fill="#1c1c1a" opacity=".08" />
        <path d="M99 80 125 109" stroke="var(--wear)" strokeWidth={13} strokeLinecap="round" />
        <circle cx="127" cy="111" r="6.5" fill={SKIN} />
        {/* マフラー（冬） */}
        <g style={{ opacity: "var(--scarf, 0)" }}>
          <rect x="74" y="53" width="40" height="15" rx="7.5" fill="#ffe45e" />
          <rect x="78" y="60" width="12" height="34" rx="5" fill="#ffd93b" />
        </g>
        <circle cx="95" cy="37" r="19.5" fill={SKIN} />
        <path d="M74 42c-5-19 5-32 23-32 13 0 22 8 21 20-12 1-21-3-27-11-2 10-7 18-17 23z" fill="#2b2733" />
        <circle cx="71" cy="31" r="9" fill="#2b2733" />
        <circle cx="106" cy="39" r="2.2" fill="#2b2733" />
        <circle cx="100" cy="46" r="3.8" fill="#f2a59b" opacity=".75" />
        {/* 麦わら帽子（夏） */}
        <g style={{ opacity: "var(--hat, 0)" }}>
          <ellipse cx="98" cy="23" rx="33" ry="6.5" fill="#e9cf8f" />
          <path d="M77 23c0-15 8-22 20-22s20 7 20 22z" fill="#f4e0aa" />
          <path d="M77 18h40v5H77z" fill="#8f7be0" />
        </g>
      </g>

      {/* うちの子（柴っぽい子） */}
      <g data-bob="2.2">
        <g className="walk-tail">
          <path d="M214 152c-11-4-15-15-10-22 5-6 14-3 13 4" fill="none" stroke={SHIBA} strokeWidth={13} strokeLinecap="round" />
          <path d="M207 137c1-5 6-6 9-3" fill="none" stroke={BELLY} strokeWidth={6} strokeLinecap="round" />
        </g>
        {dogLeg(224, 0, SHIBA_D)}
        {dogLeg(264, 3.14, SHIBA_D)}
        <path d="M208 152c0-11 9-18 19-18h36c12 0 22 6 26 16l2 6c0 9-7 16-16 16h-48c-10 0-19-8-19-20z" fill={SHIBA} />
        <path d="M218 168c10-7 46-7 62 0-4 3-8 4-13 4h-36c-5 0-9-1-13-4z" fill={BELLY} />
        {dogLeg(232, 3.14, SHIBA)}
        {dogLeg(272, 0, SHIBA)}
        <path d="M257 135c-3 12-3 25 0 37" fill="none" stroke="#3b4a8c" strokeWidth={7} strokeLinecap="round" />
        <circle cx="258" cy="140" r="3" fill="#ffe45e" />
        <path d="M275 107l6 18-15 2z" fill={SHIBA_D} />
        <path d="M297 105l4 18-14-3z" fill={SHIBA} />
        <path d="M267 133c0-12 9-20 21-20s20 7 21 16l11 5c3 2 3 6 0 8l-9 5c-4 6-13 9-22 9-12 0-22-10-22-23z" fill={SHIBA} />
        <path d="M290 139c6-3 15-3 21 1l8 3c2 1 2 3 0 4l-8 4c-4 4-11 6-18 5-5-4-6-11-3-17z" fill={BELLY} />
        <circle cx="320" cy="139" r="3.6" fill="#2b2733" />
        <circle cx="296" cy="130" r="2.6" fill="#2b2733" />
        <circle cx="288" cy="140" r="3.5" fill="#f2a59b" opacity=".6" />
      </g>
    </svg>
  );
}

/* ================= 景色の部品（地面は y = 320。線でふちどらず、面の重なりで描く） ================= */
const G = 320;
type XY = { x: number };

function House({ x, w, h, body, shade, roof, win = "#fffaf0", snow }: XY & { w: number; h: number; body: string; shade: string; roof: string; win?: string; snow?: boolean }) {
  const y = G - h;
  const peak = y - w * 0.34;
  return (
    <g>
      <rect x={x + w * 0.62} y={peak + w * 0.08} width={w * 0.1} height={w * 0.22} fill={shade} />
      <rect x={x} y={y} width={w} height={h} fill={body} />
      <rect x={x + w * 0.68} y={y} width={w * 0.32} height={h} fill={shade} />
      <path d={`M${x - 12} ${y + 4}L${x + w / 2} ${peak}L${x + w + 12} ${y + 4}z`} fill={roof} />
      {snow && <path d={`M${x - 12} ${y + 4}L${x + w / 2} ${peak}L${x + w + 12} ${y + 4}l-18 0q-10 12-22 2t-24 4-26-2-26 4-24-4-22 6z`} fill="#fff" />}
      <rect x={x + w * 0.12} y={y + h * 0.22} width={w * 0.24} height={h * 0.28} rx="5" fill={win} />
      <rect x={x + w * 0.42} y={y + h * 0.22} width={w * 0.16} height={h * 0.28} rx="5" fill={win} />
      <rect x={x + w * 0.74} y={G - h * 0.48} width={w * 0.18} height={h * 0.48} rx="6" fill={roof} />
    </g>
  );
}

/** こんもりした木。色を3つ渡すと、明るい面と暗い面ができる */
function Tree({ x, h, c, trunk = "#7a5b52" }: XY & { h: number; c: [string, string, string]; trunk?: string }) {
  const p = (dx: number, dy: number, r: number, f: string) => <circle cx={x + dx * h} cy={G - dy * h} r={r * h} fill={f} />;
  return (
    <g>
      <path d={`M${x - h * 0.035} ${G}L${x - h * 0.02} ${G - h * 0.5}h${h * 0.04}L${x + h * 0.035} ${G}z`} fill={trunk} />
      <path d={`M${x} ${G - h * 0.36}l${h * 0.16} ${-h * 0.14}`} stroke={trunk} strokeWidth={h * 0.03} strokeLinecap="round" />
      {p(-0.22, 0.58, 0.2, c[2])}
      {p(0.22, 0.56, 0.2, c[2])}
      {p(0, 0.7, 0.28, c[1])}
      {p(-0.12, 0.76, 0.17, c[0])}
      {p(0.14, 0.62, 0.15, c[0])}
    </g>
  );
}
const SAKURA: [string, string, string] = ["#fbd5e3", "#f7b9d1", "#ee9dbd"];
const GREEN: [string, string, string] = ["#6cc596", "#46ad7e", "#2f9169"];
const MAPLE: [string, string, string] = ["#f59a55", "#e56f3c", "#c64f30"];

/** いちょう（しずく形） */
function Ginkgo({ x, h }: XY & { h: number }) {
  return (
    <g>
      <rect x={x - h * 0.025} y={G - h * 0.5} width={h * 0.05} height={h * 0.5} fill="#6b5148" />
      <path d={`M${x} ${G - h}c${h * 0.24} ${h * 0.24} ${h * 0.3} ${h * 0.5} ${h * 0.14} ${h * 0.68}q${-h * 0.14} ${h * 0.1} ${-h * 0.28} 0c${-h * 0.16} ${-h * 0.18} ${-h * 0.1} ${-h * 0.44} ${h * 0.14} ${-h * 0.68}z`} fill="#f5c63f" />
      <path d={`M${x} ${G - h}c${h * 0.24} ${h * 0.24} ${h * 0.3} ${h * 0.5} ${h * 0.14} ${h * 0.68}q${-h * 0.07} ${h * 0.05} ${-h * 0.14} ${h * 0.05}z`} fill="#eab02c" />
      <rect x={x - h * 0.1} y={G - 10} width={h * 0.2} height="10" rx="3" fill="#8b8496" />
    </g>
  );
}

/** もみの木。雪をのせられる */
function Fir({ x, h, snow, c = ["#3f8a80", "#2f6f6c"] }: XY & { h: number; snow?: boolean; c?: string[] }) {
  const tier = (top: number, w: number, bot: number) => `M${x} ${G - h * top}L${x + h * w} ${G - h * bot}H${x - h * w}z`;
  return (
    <g>
      <rect x={x - h * 0.03} y={G - h * 0.16} width={h * 0.06} height={h * 0.16} fill="#5d4a4a" />
      {[
        [0.62, 0.26, 0.12],
        [0.82, 0.21, 0.36],
        [1, 0.16, 0.6],
      ].map(([t, w, b], i) => (
        <g key={i}>
          <path d={tier(t, w, b)} fill={c[0]} />
          <path d={`M${x} ${G - h * t}L${x + h * w} ${G - h * b}H${x}z`} fill={c[1]} />
          {snow && <path d={`M${x} ${G - h * t}l${h * w * 0.5} ${h * (t - b) * 0.5}q${-h * 0.05} ${h * 0.05} ${-h * 0.1} 0t${-h * 0.1} ${h * 0.02}-${h * 0.1} ${-h * 0.02}-${h * 0.1} 0z`} fill="#fff" />}
        </g>
      ))}
    </g>
  );
}

/** 葉を落とした木。lights で、イルミネーションの粒をつける */
function Bare({ x, h, c = "#6c7396", lights }: XY & { h: number; c?: string; lights?: boolean }) {
  const tips: [number, number][] = [
    [-0.26, 0.86],
    [-0.1, 1],
    [0.12, 0.96],
    [0.28, 0.8],
    [-0.32, 0.62],
    [0.34, 0.58],
  ];
  return (
    <g fill="none" stroke={c} strokeLinecap="round">
      <path d={`M${x} ${G}V${G - h * 0.5}`} strokeWidth={h * 0.05} />
      {tips.map(([dx, dy], i) => (
        <path key={i} d={`M${x} ${G - h * (0.42 + (i % 3) * 0.06)}Q${x + dx * h * 0.3} ${G - dy * h * 0.8} ${x + dx * h} ${G - dy * h}`} strokeWidth={h * 0.026} />
      ))}
      {lights &&
        Array.from({ length: 22 }, (_, i) => {
          const [dx, dy] = tips[i % 6];
          const f = 0.35 + ((i * 7) % 10) / 15;
          return <circle key={i} className="walk-light" style={{ animationDelay: `${-i * 0.37}s` }} cx={x + dx * h * f + ((i * 13) % 9) - 4} cy={G - h * (0.45 + (dy - 0.45) * f)} r="4" fill={i % 3 ? "#ffe45e" : "#fff"} stroke="none" />;
        })}
    </g>
  );
}

function Lamp({ x, lit, c = "#4a4a68" }: XY & { lit?: boolean; c?: string }) {
  return (
    <g>
      {lit && <circle cx={x} cy={G - 170} r="60" fill="#ffe45e" opacity=".22" />}
      {lit && <circle cx={x} cy={G - 170} r="30" fill="#ffe45e" opacity=".3" />}
      <rect x={x - 3} y={G - 160} width="6" height="160" fill={c} />
      <rect x={x - 12} y={G - 184} width="24" height="26" rx="6" fill={lit ? "#fff3a6" : "#fff"} />
      <rect x={x - 15} y={G - 190} width="30" height="8" rx="4" fill={c} />
    </g>
  );
}

function Bench({ x, c = "#c98a5e" }: XY & { c?: string }) {
  return (
    <g>
      <rect x={x} y={G - 78} width="130" height="12" rx="5" fill={c} />
      <rect x={x} y={G - 56} width="130" height="12" rx="5" fill={c} />
      <rect x={x - 6} y={G - 40} width="142" height="12" rx="5" fill={c} />
      <rect x={x + 10} y={G - 80} width="7" height="80" fill="#4a4a68" />
      <rect x={x + 113} y={G - 80} width="7" height="80" fill="#4a4a68" />
    </g>
  );
}

/** ビル。窓は、点いているもの（lit）とそうでないものを混ぜる */
function Tower({ x, w, h, body, shade, win, lit, cols = 3, seed = 1, shop }: XY & { w: number; h: number; body: string; shade: string; win: string; lit?: string; cols?: number; seed?: number; shop?: string }) {
  const y = G - h;
  const base = shop ? 64 : 22;
  const rows = Math.floor((h - base - 24) / 34);
  const cw = (w * 0.72 - (cols - 1) * 10) / cols;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={body} />
      <rect x={x + w * 0.8} y={y} width={w * 0.2} height={h} fill={shade} />
      <rect x={x + w * 0.3} y={y - 14} width={w * 0.3} height="14" fill={shade} />
      {Array.from({ length: rows * cols }, (_, i) => {
        const on = lit && (i * 7 + seed * 3) % 5 < 3;
        return <rect key={i} x={x + w * 0.08 + (i % cols) * (cw + 10)} y={y + 22 + Math.floor(i / cols) * 34} width={cw} height="20" rx="3" fill={on ? lit : win} />;
      })}
      {shop && (
        <>
          <rect x={x + w * 0.08} y={G - 50} width={w * 0.5} height="38" rx="4" fill={lit ?? "#fff7e2"} />
          <rect x={x + w * 0.64} y={G - 54} width={w * 0.2} height="54" rx="4" fill={shade} />
          <path d={`M${x - 6} ${G - 74}h${w + 12}v12q${-(w + 12) / 8} 12 ${-(w + 12) / 4} 0t${-(w + 12) / 4} 0 ${-(w + 12) / 4} 0 ${-(w + 12) / 4} 0z`} fill={shop} />
        </>
      )}
    </g>
  );
}

/** やしの木 */
function Palm({ x, h }: XY & { h: number }) {
  const top = G - h;
  const frond = (dx: number, dy: number, c: string) => <path key={`${dx}${dy}`} d={`M${x + 14} ${top}Q${x + 14 + dx * 0.5} ${top + dy - 34} ${x + 14 + dx} ${top + dy}Q${x + 14 + dx * 0.45} ${top + dy - 8} ${x + 14} ${top}z`} fill={c} />;
  return (
    <g>
      <path d={`M${x - 9} ${G}Q${x - 6} ${G - h * 0.5} ${x + 8} ${top}h12Q${x + 8} ${G - h * 0.5} ${x + 9} ${G}z`} fill="#b98a5e" />
      <path d={`M${x - 6} ${G - h * 0.3}h14M${x - 3} ${G - h * 0.5}h14M${x + 2} ${G - h * 0.7}h13`} stroke="#9a6f48" strokeWidth="4" />
      {frond(-96, 40, "#2f9169")}
      {frond(96, 44, "#2f9169")}
      {frond(-80, -14, "#46ad7e")}
      {frond(82, -10, "#46ad7e")}
      {frond(-44, 62, "#46ad7e")}
      {frond(48, 66, "#6cc596")}
      {frond(4, -44, "#6cc596")}
      <circle cx={x + 8} cy={top + 8} r="8" fill="#8a5a3c" />
      <circle cx={x + 22} cy={top + 10} r="8" fill="#7a4d32" />
    </g>
  );
}

/** ビーチパラソルと、チェア */
function Parasol({ x, c }: XY & { c: string }) {
  const y = G - 150;
  return (
    <g>
      <rect x={x - 3} y={y} width="6" height="150" fill="#8d6b55" />
      <path d={`M${x - 92} ${y + 8}a92 70 0 0 1 184 0z`} fill="#fff" />
      {[-92, -18, 56].map((dx) => (
        <path key={dx} d={`M${x + dx} ${y + 8}a92 70 0 0 1 ${dx === -18 ? "18 -70 92 70 0 0 1 18 70" : dx < 0 ? "36 -58l1 58" : "0 0l-1 -58a92 70 0 0 1 37 58"}z`} fill={c} />
      ))}
      <circle cx={x} cy={y - 62} r="5" fill={c} />
      <path d={`M${x + 20} ${G - 12}l70 -34 10 6-58 30z`} fill={c} />
      <path d={`M${x + 20} ${G - 12}h74v8H${x + 20}z`} fill="#fff" />
      <rect x={x + 26} y={G - 6} width="5" height="6" fill="#8d6b55" />
      <rect x={x + 84} y={G - 6} width="5" height="6" fill="#8d6b55" />
    </g>
  );
}

const Board = ({ x, c, tilt }: XY & { c: string; tilt: number }) => (
  <g transform={`rotate(${tilt} ${x} ${G})`}>
    <path d={`M${x} ${G - 190}c22 40 26 130 0 190-26-60-22-150 0-190z`} fill={c} />
    <path d={`M${x} ${G - 186}V${G - 4}`} stroke="#fff" strokeWidth="4" opacity=".8" />
  </g>
);

const Ring = ({ x }: XY) => (
  <g>
    <circle cx={x} cy={G - 26} r="20" fill="none" stroke="#fff" strokeWidth="14" />
    <circle cx={x} cy={G - 26} r="20" fill="none" stroke="#ee6a5b" strokeWidth="14" strokeDasharray="15.7 15.7" />
  </g>
);

const Mound = ({ x, w, c = "#fff" }: XY & { w: number; c?: string }) => <ellipse cx={x} cy={G + 4} rx={w / 2} ry={w * 0.16} fill={c} />;

/* ================= うしろの景色（1枚は 1760 × 320。手前より少しゆっくり流れる） ================= */

function SpringBack() {
  const c: [string, string, string] = ["#f9dbe7", "#f5c9db", "#efb8cf"];
  return (
    <g opacity=".85">
      {[-330, -150, 80, 300, 470, 700, 900, 1080, 1250, 1420, 1600].map((x, i) => (
        <Tree key={x} x={x} h={150 + (i % 3) * 30} c={c} trunk="#b99aa4" />
      ))}
      <House x={150} w={110} h={90} body="#f6e9ee" shade="#ecd9e3" roof="#d7a9c0" />
      <House x={560} w={100} h={84} body="#f6e9ee" shade="#ecd9e3" roof="#c7b0de" />
      <House x={980} w={120} h={96} body="#f6e9ee" shade="#ecd9e3" roof="#d7a9c0" />
      <House x={1470} w={104} h={88} body="#f6e9ee" shade="#ecd9e3" roof="#c7b0de" />
    </g>
  );
}

/** 海。入道雲と、とおくの島、灯台 */
function SummerBack() {
  return (
    <g>
      <defs>
        <linearGradient id="sea-edge" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".08" stopColor="#fff" />
          <stop offset=".92" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="sea-mask">
          <rect width="1760" height="320" fill="url(#sea-edge)" />
        </mask>
      </defs>
      {/* 入道雲：水平線から、もくもくと高く */}
      <g fill="#fff">
        <path d="M560 228c-40 0-52-34-26-50-22-22-6-60 26-56-12-40 34-70 66-44 10-46 84-52 100-6 40-18 78 22 54 58 34 6 40 50 4 62 22 10 12 36-12 36z" />
        <path d="M1180 228c-34 0-44-30-22-44-18-20-4-52 24-48-10-36 30-62 58-40 10-40 74-46 88-6 34-14 66 18 46 50 28 6 32 44 2 54 18 10 10 34-12 34z" opacity=".96" />
        <path d="M150 226c-34 0-46-30-22-44-10-30 26-52 50-34 8-34 62-40 76-6 30-12 58 16 42 42 26 6 26 42-6 42z" />
        <path d="M860 226c-30 0-40-26-20-38-8-26 22-46 44-30 6-30 54-36 66-6 26-10 50 14 36 36 24 6 22 38-6 38z" opacity=".9" />
        <path d="M1420 226c-34 0-46-30-22-44-10-30 26-52 50-34 8-34 62-40 76-6 30-12 58 16 42 42 26 6 26 42-6 42z" opacity=".95" />
      </g>
      <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">
        <path d="M330 120q14-14 26 0q14-14 26 0M410 90q10-10 20 0q10-10 20 0M980 70q14-14 26 0q14-14 26 0M1560 110q12-12 22 0q12-12 22 0" />
      </g>
      <g mask="url(#sea-mask)">
        <rect y="222" width="1760" height="98" fill="#2f9fd6" />
        <rect y="222" width="1760" height="10" fill="#7fd0ee" />
        <path d="M520 222c30-22 110-26 170 0z" fill="#4c9f8f" />
        <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".75">
          <path d="M90 252h70M330 276h50M620 250h80M840 284h60M1040 258h70M1220 290h40M200 300h60M1400 262h70M1560 284h50M1660 252h60" />
        </g>
        <path d="M410 250h70l-12 18h-46z" fill="#fff" />
        <path d="M444 250v-52l30 44z" fill="#ffe45e" />
      </g>
      <g>
        <path d="M1118 232l10-98h28l10 98z" fill="#fff" />
        <path d="M1123 190h38l2 20h-42z" fill="#ee6a5b" />
        <rect x="1124" y="116" width="36" height="20" rx="4" fill="#3b4a8c" />
        <path d="M1128 116l14-14 14 14z" fill="#ee6a5b" />
        <path d="M1090 232c20-16 90-16 110 0z" fill="#5fb58a" />
      </g>
    </g>
  );
}

/** とおくのビル群と、電波塔 */
function AutumnBack() {
  const hs = [150, 210, 120, 250, 180, 280, 140, 230, 170, 260, 130, 200, 160, 240, 150, 270, 190, 220];
  return (
    <g>
      <g fill="#a8553f" opacity=".7">
        {hs.map((h, i) => (
          <rect key={i} x={20 + i * 98} y={G - h} width={72 + (i % 3) * 10} height={h} rx="3" />
        ))}
      </g>
      <g fill="#c4703f" opacity=".65">
        {hs.map((h, i) => (
          <rect key={i} x={64 + i * 98} y={G - h * 0.62} width="50" height={h * 0.62} rx="3" />
        ))}
      </g>
      <g fill="#ffd58e" opacity=".8">
        {hs.flatMap((h, i) => Array.from({ length: Math.floor(h / 46) }, (_, r) => <rect key={`${i}-${r}`} x={32 + i * 98 + ((r * 17 + i * 5) % 40)} y={G - h + 18 + r * 40} width="12" height="8" rx="2" />))}
      </g>
      <g>
        <path d="M770 320l34-270h12l34 270h-16l-24-190-24 190z" fill="#e8674f" />
        <path d="M790 150h40v12h-40zM782 220h56v12h-56z" fill="#fff" />
        <rect x="806" y="22" width="8" height="34" fill="#e8674f" />
      </g>
    </g>
  );
}

/** 夜のビル群。窓に明かり */
function WinterBack() {
  const hs = [170, 240, 130, 280, 200, 150, 260, 180, 290, 140, 220, 160, 250, 190, 270, 150, 230, 180];
  return (
    <g>
      <g fill="#1c2452">
        {hs.map((h, i) => (
          <rect key={i} x={10 + i * 100} y={G - h} width={78 + (i % 3) * 8} height={h} rx="3" />
        ))}
      </g>
      <g fill="#ffe9a3">
        {hs.flatMap((h, i) =>
          Array.from({ length: Math.floor(h / 30) * 3 }, (_, r) =>
            (r * 5 + i * 3) % 4 < 2 ? <rect key={`${i}-${r}`} className={(r + i) % 5 === 0 ? "walk-light" : undefined} style={{ animationDelay: `${-r * 0.7}s` }} x={20 + i * 100 + (r % 3) * 22} y={G - h + 16 + Math.floor(r / 3) * 28} width="12" height="10" rx="2" /> : null,
          ),
        )}
      </g>
    </g>
  );
}

/* ================= 手前の景色（1枚は 2200 × 320） ================= */

/** 春の朝：桜並木の住宅街 */
function Spring() {
  const tulip = (x: number, c: string) => (
    <g key={x}>
      <path d={`M${x} 320v-30`} stroke="#5fb07a" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${x - 9} 276c0 12 4 16 9 16s9-4 9-16l-5 6-4-8-4 8z`} fill={c} />
    </g>
  );
  return (
    <>
      <Tree x={120} h={230} c={SAKURA} />
      <House x={230} w={190} h={150} body="#fffaf3" shade="#f1e6da" roof="#e58fa9" />
      <g fill="#fff">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={452 + i * 22} y={G - 46} width="12" height="46" rx="6" />
        ))}
        <rect x="446" y={G - 34} width="200" height="8" rx="4" />
      </g>
      <Tree x={720} h={260} c={SAKURA} />
      <House x={830} w={220} h={180} body="#f1ecfb" shade="#e2daf5" roof="#8f7be0" />
      <g>
        <rect x="1100" y={G - 74} width="8" height="74" fill="#6a6a80" />
        <rect x="1080" y={G - 112} width="48" height="44" rx="10" fill="#ee6a5b" />
        <rect x="1090" y={G - 96} width="28" height="5" rx="2.5" fill="#fff" />
      </g>
      <Tree x={1230} h={240} c={SAKURA} />
      <Bench x={1330} />
      <House x={1520} w={180} h={160} body="#fffaf3" shade="#f1e6da" roof="#f0a56b" />
      <Tree x={1790} h={270} c={SAKURA} />
      <House x={1890} w={200} h={150} body="#f1ecfb" shade="#e2daf5" roof="#e58fa9" />
      {[470, 500, 530, 1140, 1170, 1730, 2120, 2150].map((x, i) => tulip(x, ["#ee6a5b", "#ffd93b", "#f08fb0"][i % 3]))}
    </>
  );
}

/** 夏の昼：海ぞいの道。ひまわり、バス停、かき氷 */
function Summer() {
  const flower = (x: number, h: number) => (
    <g key={x}>
      <path d={`M${x} 320V${G - h}`} stroke="#3f9a5f" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${x} ${G - h * 0.4}q24-16 34 4q-20 10-34-4zM${x} ${G - h * 0.6}q-24-16-34 4q20 10 34-4z`} fill="#4fb070" />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={x + Math.cos((i * Math.PI) / 5) * 20} cy={G - h + Math.sin((i * Math.PI) / 5) * 20} r="10" fill="#ffd93b" />
      ))}
      <circle cx={x} cy={G - h} r="14" fill="#8a5a3c" />
    </g>
  );
  return (
    <>
      {/* ガードレール */}
      <g fill="#fff">
        <rect y={G - 42} width="2200" height="12" rx="6" />
        {Array.from({ length: 19 }, (_, i) => (
          <rect key={i} x={30 + i * 120} y={G - 42} width="8" height="42" />
        ))}
      </g>
      <Tree x={110} h={250} c={GREEN} />
      {[250, 300, 350, 400].map((x, i) => flower(x, 130 + (i % 2) * 34))}
      {/* バス停 */}
      <g>
        <rect x="560" y={G - 150} width="210" height="12" rx="6" fill="#3b4a8c" />
        <rect x="572" y={G - 140} width="8" height="140" fill="#7c86b8" />
        <rect x="750" y={G - 140} width="8" height="140" fill="#7c86b8" />
        <rect x="596" y={G - 52} width="140" height="12" rx="5" fill="#f4e0aa" />
        <rect x="606" y={G - 42} width="7" height="42" fill="#7c86b8" />
        <rect x="720" y={G - 42} width="7" height="42" fill="#7c86b8" />
        <rect x="812" y={G - 170} width="7" height="170" fill="#7c86b8" />
        <circle cx="816" cy={G - 190} r="28" fill="#3b4a8c" />
        <circle cx="816" cy={G - 190} r="18" fill="#fff" />
        <rect x="798" y={G - 150} width="36" height="46" rx="5" fill="#fff" />
      </g>
      <Palm x={470} h={250} />
      <Parasol x={920} c="#ee6a5b" />
      <Ring x={1060} />
      <Palm x={1100} h={280} />
      {/* かき氷の屋台 */}
      <g>
        <rect x="1160" y={G - 150} width="8" height="150" fill="#8d6b55" />
        <rect x="1360" y={G - 150} width="8" height="150" fill="#8d6b55" />
        <rect x="1150" y={G - 70} width="228" height="70" rx="6" fill="#fff" />
        <rect x="1150" y={G - 70} width="228" height="14" fill="#4fb3ec" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${1140 + i * 41.5} ${G - 172}h41.5v20q-20.75 16-41.5 0z`} fill={i % 2 ? "#fff" : "#4fb3ec"} />
        ))}
        <rect x="1396" y={G - 200} width="5" height="200" fill="#8d6b55" />
        <rect x="1401" y={G - 198} width="52" height="74" rx="4" fill="#fff" />
        <path d="M1401 -1" />
        <text x="1427" y={G - 146} textAnchor="middle" fontSize="40" fontWeight="900" fill="#ee6a5b">
          氷
        </text>
        <path d={`M1401 ${G - 134}q26 12 52 0v10q-26 12-52 0z`} fill="#4fb3ec" />
      </g>
      {[1540, 1590, 1640, 1690, 1740].map((x, i) => flower(x, 120 + ((i * 2) % 3) * 30))}
      <Board x={1480} c="#ffd93b" tilt={-6} />
      <Board x={1510} c="#ee6a5b" tilt={5} />
      <Parasol x={1850} c="#4fb3ec" />
      <Palm x={2010} h={270} />
      <Tree x={2130} h={190} c={GREEN} />
    </>
  );
}

/** 秋の夕方：都心。れんが色のビルと、もみじ・いちょうの並木。足もとは落ち葉 */
function Autumn() {
  const B = { body: "#a9503f", shade: "#8f4135", win: "#c47a68", lit: "#ffd58e" };
  const C = { body: "#f0e0cf", shade: "#dcc8b6", win: "#d0b3a2", lit: "#ffe9b8" };
  const D = { body: "#6b4a6e", shade: "#5a3d5e", win: "#8a6788", lit: "#ffd58e" };
  return (
    <>
      <Tower x={40} w={170} h={290} {...B} cols={4} seed={1} shop="#f5c63f" />
      <Tower x={330} w={200} h={230} {...C} cols={4} seed={2} shop="#c64f30" />
      <Tower x={560} w={140} h={300} {...D} seed={3} />
      <Tower x={920} w={230} h={260} {...C} cols={5} seed={4} shop="#e56f3c" />
      <Tower x={1290} w={160} h={295} {...B} seed={5} shop="#f5c63f" />
      <Tower x={1480} w={190} h={215} {...D} cols={4} seed={6} />
      <Tower x={1940} w={220} h={280} {...B} cols={5} seed={7} shop="#f0e0cf" />
      {/* 信号 */}
      <g>
        <rect x="850" y={G - 190} width="7" height="190" fill="#4a4a68" />
        <rect x="834" y={G - 236} width="40" height="92" rx="12" fill="#2b2733" />
        <circle cx="854" cy={G - 214} r="10" fill="#6f6a7c" />
        <circle cx="854" cy={G - 190} r="10" fill="#6f6a7c" />
        <circle cx="854" cy={G - 166} r="10" fill="#5fd39a" />
      </g>
      {/* 並木：もみじといちょうを交互に */}
      <Tree x={130} h={190} c={MAPLE} />
      <Ginkgo x={270} h={215} />
      <Tree x={440} h={205} c={MAPLE} />
      <Ginkgo x={620} h={200} />
      <Tree x={760} h={240} c={MAPLE} />
      <Ginkgo x={990} h={210} />
      <Tree x={1200} h={235} c={MAPLE} />
      <Ginkgo x={1390} h={220} />
      <Tree x={1570} h={200} c={MAPLE} />
      <Ginkgo x={1740} h={225} />
      <Bench x={1790} c="#8d6b55" />
      <Tree x={2060} h={215} c={MAPLE} />
      {/* 落ち葉。木の根もとに、こんもり */}
      {[130, 440, 760, 1200, 1570, 2060].map((x) => (
        <ellipse key={x} cx={x + 20} cy={G + 2} rx="74" ry="12" fill="#e56f3c" />
      ))}
      {[270, 620, 990, 1390, 1740].map((x) => (
        <ellipse key={x} cx={x - 10} cy={G + 2} rx="70" ry="11" fill="#f5c63f" />
      ))}
      <g>
        {Array.from({ length: 70 }, (_, i) => {
          const x = 20 + ((i * 197) % 2160);
          return <ellipse key={i} cx={x} cy={G - 4 - (i % 4) * 2} rx="9" ry="4.5" fill={["#f5c63f", "#e56f3c", "#f59a55", "#c64f30"][i % 4]} transform={`rotate(${((i * 37) % 60) - 30} ${x} ${G - 4})`} />;
        })}
      </g>
    </>
  );
}

/** 冬の夜：街のイルミネーション */
function Winter() {
  const N = { body: "#2a3466", shade: "#222b58", win: "#3a4680", lit: "#ffe45e" };
  const M = { body: "#3b4788", shade: "#313c76", win: "#4b5899", lit: "#fff3a6" };
  return (
    <>
      <Tower x={30} w={180} h={270} {...N} cols={4} seed={2} shop="#dc5a4b" />
      <Bare x={280} h={220} c="#8b93c4" lights />
      <Tower x={350} w={210} h={300} {...M} cols={5} seed={5} shop="#ffe45e" />
      <Lamp x={620} lit c="#8b93c4" />
      <Bare x={720} h={240} c="#8b93c4" lights />
      <Tower x={800} w={160} h={230} {...N} seed={3} shop="#8f7be0" />
      {/* おおきなツリー */}
      <Fir x={1090} h={290} snow c={["#2f7f78", "#256763"]} />
      <g>
        <path d="M1090 16l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffe45e" />
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} className="walk-light" style={{ animationDelay: `${-i * 0.4}s` }} cx={1090 + (((i * 53) % 100) - 50) * (0.5 + (i % 5) * 0.22)} cy={90 + i * 13} r="5" fill={["#ffe45e", "#fff", "#ee6a5b"][i % 3]} />
        ))}
      </g>
      <Tower x={1230} w={200} h={280} {...M} cols={4} seed={7} shop="#dc5a4b" />
      <Bare x={1500} h={230} c="#8b93c4" lights />
      <Lamp x={1590} lit c="#8b93c4" />
      <Tower x={1650} w={230} h={250} {...N} cols={5} seed={4} shop="#ffe45e" />
      <Bare x={1960} h={220} c="#8b93c4" lights />
      <Tower x={2030} w={150} h={300} {...M} seed={9} />
      {[150, 520, 900, 1380, 1800, 2120].map((x, i) => (
        <Mound key={x} x={x} w={150 + (i % 3) * 50} />
      ))}
    </>
  );
}

/** 冬の夜：雪の住宅街。窓に明かり、雪だるま */
function WinterTown() {
  const win = "#ffe9a3";
  return (
    <>
      <Fir x={100} h={230} snow />
      <House x={190} w={200} h={150} body="#4a5594" shade="#3d4884" roof="#2a3466" win={win} snow />
      <Bare x={470} h={210} c="#8b93c4" />
      <Lamp x={560} lit c="#8b93c4" />
      <House x={640} w={220} h={175} body="#56619f" shade="#48538f" roof="#2a3466" win={win} snow />
      {/* 雪だるま */}
      <g>
        <circle cx="960" cy={G - 34} r="38" fill="#fff" />
        <circle cx="960" cy={G - 92} r="27" fill="#fff" />
        <circle cx="952" cy={G - 98} r="3.5" fill="#2b2733" />
        <circle cx="968" cy={G - 98} r="3.5" fill="#2b2733" />
        <path d={`M960 ${G - 90}l22 5-22 5z`} fill="#f08a4b" />
        <rect x="934" y={G - 74} width="52" height="10" rx="5" fill="#dc5a4b" />
        <path d={`M940 ${G - 118}h40l-5-30h-30z`} fill="#3b4a8c" />
      </g>
      <Fir x={1090} h={270} snow />
      <Fir x={1200} h={200} snow />
      <House x={1300} w={190} h={160} body="#4a5594" shade="#3d4884" roof="#2a3466" win={win} snow />
      <Bare x={1570} h={230} c="#8b93c4" />
      <House x={1660} w={230} h={180} body="#56619f" shade="#48538f" roof="#2a3466" win={win} snow />
      <Lamp x={1950} lit c="#8b93c4" />
      <Fir x={2060} h={250} snow />
      {[120, 480, 960, 1500, 1920, 2150].map((x, i) => (
        <Mound key={x} x={x} w={170 + (i % 3) * 60} />
      ))}
    </>
  );
}

/* ================= いちばん手前（1枚は 5130 × 120。ぼかして、はやく流す） ================= */
function Front({ season }: { season: number }) {
  const xs = Array.from({ length: 9 }, (_, i) => 180 + i * 560 + ((i * 131) % 160));
  const blade = (x: number, c: string) => <path d={`M${x - 26} 120c2-40 8-66 22-90 2 34 0 60-4 90zM${x - 2} 120c0-50 6-84 26-110 0 44-6 80-12 110zM${x + 24} 120c4-34 12-56 30-74-2 30-8 54-16 74z`} fill={c} />;
  return (
    <>
      {xs.map((x, i) => (
        <g key={x}>
          {season === 0 && (
            <>
              {blade(x, "#7fbf78")}
              <circle cx={x + 70} cy="70" r="20" fill={i % 2 ? "#f7b9d1" : "#ffd93b"} />
              <path d={`M${x + 70} 120V86`} stroke="#7fbf78" strokeWidth="6" />
            </>
          )}
          {season === 1 && (
            <>
              {blade(x, "#2f9169")}
              {blade(x + 90, "#46ad7e")}
            </>
          )}
          {season === 2 && (
            <>
              {blade(x, "#c98a3c")}
              <ellipse cx={x + 110} cy="112" rx="70" ry="16" fill="#f5c63f" />
              <ellipse cx={x + 150} cy="106" rx="34" ry="10" fill="#e56f3c" />
            </>
          )}
          {season === 3 && (
            <>
              <ellipse cx={x} cy="122" rx="190" ry="44" fill="#fff" />
              <path d={`M${x + 60} 90l-14-56M${x + 54} 66l22-20M${x + 50} 50l-18-12`} stroke="#8b93c4" strokeWidth="5" strokeLinecap="round" fill="none" />
            </>
          )}
        </g>
      ))}
    </>
  );
}
