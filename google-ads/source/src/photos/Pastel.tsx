import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as fredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as caveat } from "@remotion/google-fonts/Caveat";
import { loadFont as nunito } from "@remotion/google-fonts/Nunito";
import { APP_NAME } from "../ad/theme";
import { AppIcon } from "../motion/kit";

/**
 * v5 image assets (Dec 2026): a pastel, playful look with everyday photos (friends, food, pets, family) instead of the
 * travel set. Photos: public/moments/ (Unsplash License, credits in public/moments/credits.json).
 *   scrapbook: taped photo prints of a party on grid paper, one of them a playing video
 *   roll:      a camera roll of picked photos turning into a neat collage
 *   moments:   four pastel tiles, one small collage each for friends, food, pets and family
 */
export type PastelDesign = "scrapbook" | "roll" | "moments";

const DISPLAY = fredoka("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
const HAND = caveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const BODY = nunito("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;

export const P = {
  ink: "#2B2340",
  cream: "#FFF8EE",
  mint: "#C9F0DD",
  mintDeep: "#8FD9B6",
  peach: "#FFD9C4",
  peachDeep: "#FFB08C",
  sky: "#CFE6FF",
  skyDeep: "#8EC0F5",
  butter: "#FFF1A8",
  butterDeep: "#FFDD55",
  lilac: "#E7DCFF",
  lilacDeep: "#BFA6FF",
  pink: "#FF7AA2",
  coral: "#FF8F6B",
};

const MOMENTS = [
  "cheers-sky", "toast-glasses", "party-table", "pizza-night", "birthday-cake",
  "brunch", "latte-pour", "two-lattes", "pancakes", "pizza-snap",
  "beach-dog", "corgi-flowers", "happy-dog", "mint-cat", "box-cat",
  "rings", "bouquet-hands", "family-shore", "kids-umbrella", "sunset-walk",
] as const;
type Moment = (typeof MOMENTS)[number];

const Photo: React.FC<{ m: Moment; small?: boolean; pos?: string }> = ({ m, small, pos = "center" }) => (
  <Img
    src={staticFile(small ? `moments/thumb/${m}.jpg` : `moments/${m}.jpg`)}
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }}
  />
);

/** A "this is a video" mark: play pill top-left, progress bar along the bottom. */
const VideoMark: React.FC<{ u: number; at?: number }> = ({ u, at = 0.4 }) => (
  <>
    <div style={{ position: "absolute", left: 8 * u, top: 8 * u, display: "flex", alignItems: "center", gap: 5 * u, padding: `${4 * u}px ${10 * u}px`, borderRadius: 20 * u, background: P.pink, color: "#fff", fontFamily: DISPLAY, fontWeight: 700, fontSize: 13 * u, boxShadow: `0 ${2 * u}px ${6 * u}px rgba(0,0,0,0.2)` }}>
      <svg width={10 * u} height={11 * u} viewBox="0 0 10 11"><path d="M0 0 L10 5.5 L0 11 Z" fill="#fff" /></svg>
      Video
    </div>
    <div style={{ position: "absolute", left: 10 * u, right: 10 * u, bottom: 10 * u, height: 5 * u, borderRadius: 3 * u, background: "rgba(255,255,255,0.45)" }}>
      <div style={{ width: `${at * 100}%`, height: "100%", borderRadius: 3 * u, background: "#fff" }} />
    </div>
  </>
);

/** A strip of washi tape. */
const Tape: React.FC<{ x: number; y: number; w: number; rot: number; color: string; u: number }> = ({ x, y, w, rot, color, u }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 30 * u, background: color, opacity: 0.85, rotate: `${rot}deg`, translate: "-50% -50%", backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 ${6 * u}px, transparent ${6 * u}px ${14 * u}px)`, boxShadow: `0 ${1 * u}px ${3 * u}px rgba(0,0,0,0.08)`, zIndex: 5 }} />
);

/** A four-point sparkle. */
const Sparkle: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2, zIndex: 6 }} width={s} height={s} viewBox="0 0 20 20">
    <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" fill={color} />
  </svg>
);

/** A hand-drawn arrow (curved line with a head) from (0,0) to (w,h) in its own box. */
const Arrow: React.FC<{ x: number; y: number; w: number; h: number; bend?: number; color?: string; sw: number; flip?: boolean }> = ({ x, y, w, h, bend = 0.35, color = P.ink, sw, flip }) => {
  const cx = w / 2 + (flip ? 1 : -1) * h * bend;
  const cy = h / 2 - w * bend;
  const ang = Math.atan2(h - cy, w - cx);
  const hl = sw * 4.5;
  const a1 = ang + Math.PI * 0.82;
  const a2 = ang - Math.PI * 0.82;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", zIndex: 7 }} width={1} height={1}>
      <path d={`M0 0 Q ${cx} ${cy} ${w} ${h}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${sw * 1.4} ${sw * 1.4}`} />
      <path d={`M${w + Math.cos(a1) * hl} ${h + Math.sin(a1) * hl} L${w} ${h} L${w + Math.cos(a2) * hl} ${h + Math.sin(a2) * hl}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A note in handwriting. */
const Note: React.FC<{ x: number; y: number; size: number; rot?: number; color?: string; children: React.ReactNode }> = ({ x, y, size, rot = -4, color = P.ink, children }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: HAND, fontWeight: 700, fontSize: size, color, rotate: `${rot}deg`, whiteSpace: "nowrap", lineHeight: 1, zIndex: 8 }}>{children}</div>
);

type Rect = [number, number, number, number];
type Cell = { m: Moment; video?: boolean; pos?: string };

/** A collage card: white card, rounded photo cells from 0..1 fractions. */
const Collage: React.FC<{ cells: Rect[]; pics: Cell[]; w: number; h: number; gap: number; r: number; u: number; bg?: string; small?: boolean }> = ({ cells, pics, w, h, gap, r, u, bg = "#fff", small }) => {
  const iw = w - gap * 2;
  const ih = h - gap * 2;
  return (
    <div style={{ position: "relative", width: w, height: h, background: bg, borderRadius: r + gap }}>
      {cells.map(([x, y, cw, ch], i) => {
        const p = pics[i];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: gap + x * iw + (x > 0 ? gap / 2 : 0),
              top: gap + y * ih + (y > 0 ? gap / 2 : 0),
              width: cw * iw - (x > 0 ? gap / 2 : 0) - (x + cw < 0.999 ? gap / 2 : 0),
              height: ch * ih - (y > 0 ? gap / 2 : 0) - (y + ch < 0.999 ? gap / 2 : 0),
              borderRadius: r,
              overflow: "hidden",
            }}
          >
            <Photo m={p.m} small={small} pos={p.pos} />
            {p.video ? <VideoMark u={u} at={0.35 + i * 0.12} /> : null}
          </div>
        );
      })}
    </div>
  );
};

/* ───────────────────────── scrapbook ───────────────────────── */

/** Polaroid prints taped to grid paper. Wide box 1100 x 700, tall box 900 x 1150. */
const ScrapbookVisual: React.FC<{ s: number; tall?: boolean }> = ({ s, tall }) => {
  const u = s * 2;
  const W = tall ? 900 : 1100;
  const H = tall ? 1150 : 700;
  const print = (key: string, left: number, top: number, w: number, h: number, rot: number, m: Moment, opts: { video?: boolean; caption?: string; tape?: string; pos?: string; z?: number }) => (
    <div key={key} style={{ position: "absolute", left: left * s, top: top * s, width: w * s, height: (h + 70) * s, padding: `${14 * s}px ${14 * s}px 0`, background: "#fff", rotate: `${rot}deg`, boxShadow: `0 ${16 * s}px ${34 * s}px rgba(60,40,80,0.22)`, zIndex: opts.z ?? 2, boxSizing: "border-box" }}>
      <div style={{ position: "relative", width: "100%", height: h * s - 14 * s, overflow: "hidden", borderRadius: 4 * s }}>
        <Photo m={m} pos={opts.pos} />
        {opts.video ? <VideoMark u={u * 1.1} at={0.55} /> : null}
      </div>
      {opts.caption ? (
        <div style={{ height: 70 * s, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND, fontWeight: 700, fontSize: 36 * s, color: P.ink }}>{opts.caption}</div>
      ) : null}
      {opts.tape ? <Tape x={(w * s) / 2} y={0} w={150 * s} rot={-rot * 1.5 - 4} color={opts.tape} u={s} /> : null}
    </div>
  );
  return (
    <div style={{ position: "relative", width: W * s, height: H * s }}>
      {tall ? (
        <>
          {print("a", 40, 40, 400, 380, -6, "cheers-sky", { caption: "cheers!", tape: P.pink, pos: "center 40%" })}
          {print("b", 470, 70, 390, 400, 5, "party-table", { caption: "party time", tape: P.skyDeep })}
          {print("c", 200, 590, 500, 470, -2, "birthday-cake", { video: true, caption: "make a wish", tape: P.butterDeep, z: 3, pos: "center 60%" })}
          <Note x={690 * s} y={640 * s} size={56 * s} rot={-8} color={P.pink}>it plays!</Note>
          <Arrow x={760 * s} y={710 * s} w={-60 * s} h={110 * s} sw={6 * s} color={P.pink} flip />
          <Sparkle x={70 * s} y={500 * s} s={60 * s} color={P.butterDeep} />
          <Sparkle x={840 * s} y={520 * s} s={44 * s} color={P.pink} />
          <Sparkle x={130 * s} y={1080 * s} s={40 * s} color={P.mintDeep} />
        </>
      ) : (
        <>
          {print("a", 20, 90, 320, 330, -7, "cheers-sky", { caption: "cheers!", tape: P.pink, pos: "center 40%" })}
          {print("b", 360, 30, 380, 470, 2, "birthday-cake", { video: true, caption: "make a wish", tape: P.butterDeep, z: 3, pos: "center 60%" })}
          {print("c", 760, 110, 320, 330, 7, "party-table", { caption: "party time", tape: P.skyDeep })}
          <Note x={790 * s} y={540 * s} size={52 * s} rot={-6} color={P.pink}>it plays!</Note>
          <Arrow x={800 * s} y={560 * s} w={-60 * s} h={-90 * s} sw={6 * s} color={P.pink} />
          <Sparkle x={330 * s} y={40 * s} s={56 * s} color={P.butterDeep} />
          <Sparkle x={60 * s} y={600 * s} s={42 * s} color={P.mintDeep} />
          <Sparkle x={1060 * s} y={70 * s} s={40 * s} color={P.pink} />
        </>
      )}
    </div>
  );
};

/* ───────────────────────── roll ───────────────────────── */

const ROLL: Moment[] = ["brunch", "beach-dog", "latte-pour", "rings", "cheers-sky", "pancakes", "mint-cat", "two-lattes", "kids-umbrella", "pizza-snap", "toast-glasses", "corgi-flowers", "sunset-walk", "party-table", "box-cat", "family-shore"];
const PICKED = new Set<number>([0, 2, 5, 7, 9]);

/** Camera roll card: 4 x 4 thumbnails, five of them picked (numbered ticks). */
const RollCard: React.FC<{ w: number; s: number }> = ({ w, s }) => {
  const pad = 18 * s;
  const gap = 6 * s;
  const cell = (w - pad * 2 - gap * 3) / 4;
  let n = 0;
  return (
    <div style={{ position: "relative", width: w, padding: pad, boxSizing: "border-box", background: "#fff", borderRadius: 30 * s, boxShadow: `0 ${18 * s}px ${40 * s}px rgba(120,60,40,0.18)` }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 30 * s, color: P.ink, marginBottom: 12 * s }}>Camera roll</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(4, ${cell}px)`, gap }}>
        {ROLL.map((m, i) => {
          const picked = PICKED.has(i);
          const num = picked ? ++n : 0;
          return (
            <div key={i} style={{ position: "relative", width: cell, height: cell, borderRadius: 8 * s, overflow: "hidden", outline: picked ? `${4 * s}px solid ${P.pink}` : "none", outlineOffset: -4 * s }}>
              <Photo m={m} small />
              {picked ? null : <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.18)" }} />}
              <div style={{ position: "absolute", right: 5 * s, top: 5 * s, width: 26 * s, height: 26 * s, borderRadius: 13 * s, border: `${2.5 * s}px solid #fff`, background: picked ? P.pink : "rgba(0,0,0,0.15)", color: "#fff", fontFamily: DISPLAY, fontWeight: 700, fontSize: 15 * s, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>{picked ? num : ""}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ROLL_CELLS: Rect[] = [[0, 0, 0.55, 0.5], [0.55, 0, 0.45, 0.32], [0.55, 0.32, 0.45, 0.36], [0, 0.5, 0.55, 0.5], [0.55, 0.68, 0.45, 0.32]];
const ROLL_PICS: Cell[] = [{ m: "brunch" }, { m: "latte-pour", video: true }, { m: "two-lattes" }, { m: "pancakes" }, { m: "pizza-snap", video: true }];

/** Camera roll on the left (or top), a doodled arrow, the finished collage on the right (or bottom). Wide 1150 x 700, tall 900 x 1250. */
const RollVisual: React.FC<{ s: number; tall?: boolean }> = ({ s, tall }) => {
  const u = s * 1.9;
  if (tall) {
    return (
      <div style={{ position: "relative", width: 900 * s, height: 1250 * s }}>
        <div style={{ position: "absolute", left: 20 * s, top: 0, rotate: "-3deg" }}><RollCard w={500 * s} s={s} /></div>
        <Note x={560 * s} y={150 * s} size={54 * s} rot={-6} color={P.ink}>pick a few…</Note>
        <Arrow x={640 * s} y={230 * s} w={-60 * s} h={330 * s} sw={7 * s} color={P.coral} flip />
        <div style={{ position: "absolute", left: 200 * s, top: 580 * s, rotate: "2deg", boxShadow: `0 ${24 * s}px ${50 * s}px rgba(120,60,40,0.25)`, borderRadius: 40 * s }}>
          <Collage cells={ROLL_CELLS} pics={ROLL_PICS} w={540 * s} h={640 * s} gap={14 * s} r={22 * s} u={u} />
        </div>
        <Note x={30 * s} y={1000 * s} size={58 * s} rot={-8} color={P.pink}>ta-da!</Note>
        <Sparkle x={160 * s} y={940 * s} s={50 * s} color={P.butterDeep} />
        <Sparkle x={820 * s} y={640 * s} s={44 * s} color={P.pink} />
      </div>
    );
  }
  return (
    <div style={{ position: "relative", width: 1150 * s, height: 700 * s }}>
      <div style={{ position: "absolute", left: 10 * s, top: 90 * s, rotate: "-4deg" }}><RollCard w={430 * s} s={s * 0.88} /></div>
      <Note x={455 * s} y={170 * s} size={48 * s} rot={-6}>pick a few…</Note>
      <Arrow x={470 * s} y={260 * s} w={150 * s} h={110 * s} sw={7 * s} color={P.coral} />
      <div style={{ position: "absolute", left: 640 * s, top: 30 * s, rotate: "3deg", boxShadow: `0 ${24 * s}px ${50 * s}px rgba(120,60,40,0.25)`, borderRadius: 40 * s }}>
        <Collage cells={ROLL_CELLS} pics={ROLL_PICS} w={480 * s} h={600 * s} gap={13 * s} r={20 * s} u={u} />
      </div>
      <Note x={470 * s} y={590 * s} size={56 * s} rot={-8} color={P.pink}>ta-da!</Note>
      <Sparkle x={610 * s} y={40 * s} s={48 * s} color={P.butterDeep} />
      <Sparkle x={1130 * s} y={650 * s} s={40 * s} color={P.pink} />
    </div>
  );
};

/* ───────────────────────── moments ───────────────────────── */

const TILES: { label: string; bg: string; chip: string; cells: Rect[]; pics: Cell[] }[] = [
  { label: "Friends", bg: P.mint, chip: P.mintDeep, cells: [[0, 0, 1, 0.55], [0, 0.55, 0.5, 0.45], [0.5, 0.55, 0.5, 0.45]], pics: [{ m: "cheers-sky", pos: "center 40%" }, { m: "pizza-night" }, { m: "birthday-cake", video: true }] },
  { label: "Food", bg: P.peach, chip: P.peachDeep, cells: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]], pics: [{ m: "brunch" }, { m: "latte-pour" }, { m: "pancakes" }] },
  { label: "Pets", bg: P.sky, chip: P.skyDeep, cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 1, 0.5]], pics: [{ m: "corgi-flowers", pos: "center 35%" }, { m: "mint-cat", pos: "center 30%" }, { m: "beach-dog", video: true, pos: "center 45%" }] },
  { label: "Family", bg: P.lilac, chip: P.lilacDeep, cells: [[0, 0, 0.5, 0.6], [0.5, 0, 0.5, 0.6], [0, 0.6, 1, 0.4]], pics: [{ m: "rings" }, { m: "kids-umbrella" }, { m: "sunset-walk" }] },
];

const Tile: React.FC<{ t: (typeof TILES)[number]; w: number; h: number; s: number; rot: number }> = ({ t, w, h, s, rot }) => {
  const pad = 16 * s;
  const head = 56 * s;
  return (
    <div style={{ position: "relative", width: w, height: h, background: t.bg, borderRadius: 34 * s, rotate: `${rot}deg`, boxShadow: `0 ${14 * s}px ${30 * s}px rgba(60,40,80,0.16)`, padding: pad, boxSizing: "border-box" }}>
      <div style={{ height: head, display: "flex", alignItems: "center" }}>
        <div style={{ padding: `${6 * s}px ${18 * s}px`, borderRadius: 30 * s, background: "#fff", color: P.ink, fontFamily: DISPLAY, fontWeight: 700, fontSize: 28 * s, boxShadow: `0 ${3 * s}px 0 ${t.chip}` }}>{t.label}</div>
      </div>
      <Collage cells={t.cells} pics={t.pics} w={w - pad * 2} h={h - pad * 2 - head} gap={8 * s} r={14 * s} u={s * 1.15} bg="rgba(255,255,255,0.7)" small />
    </div>
  );
};

/** 2 x 2 tiles (box 1000 x 1000) or 4 in a row (box 1500 x 520). */
const MomentsVisual: React.FC<{ s: number; row?: boolean }> = ({ s, row }) => {
  const rots = [-3, 2, 2.5, -2];
  if (row) {
    const tw = 345;
    return (
      <div style={{ position: "relative", width: 1500 * s, height: 520 * s }}>
        {TILES.map((t, i) => (
          <div key={t.label} style={{ position: "absolute", left: (15 + i * 372) * s, top: (i % 2 ? 40 : 10) * s }}>
            <Tile t={t} w={tw * s} h={460 * s} s={s} rot={rots[i]} />
          </div>
        ))}
        <Sparkle x={380 * s} y={30 * s} s={46 * s} color={P.butterDeep} />
        <Sparkle x={1120 * s} y={500 * s} s={40 * s} color={P.pink} />
      </div>
    );
  }
  return (
    <div style={{ position: "relative", width: 1000 * s, height: 1000 * s }}>
      {TILES.map((t, i) => (
        <div key={t.label} style={{ position: "absolute", left: (i % 2 ? 515 : 25) * s, top: (i < 2 ? 20 : 515) * s }}>
          <Tile t={t} w={460 * s} h={465 * s} s={s} rot={rots[i]} />
        </div>
      ))}
      <Sparkle x={500 * s} y={500 * s} s={70 * s} color={P.butterDeep} />
      <Sparkle x={30 * s} y={30 * s} s={40 * s} color={P.pink} />
      <Sparkle x={975 * s} y={975 * s} s={44 * s} color={P.mintDeep} />
    </div>
  );
};

/* ───────────────────────── frame ───────────────────────── */

const COPY: Record<PastelDesign, { title: [string, string]; sub: string; bg: string; hl: string }> = {
  scrapbook: { title: ["Your best moments,", "one collage."], sub: "Photos and videos together, videos keep playing", bg: P.mint, hl: P.pink },
  roll: { title: ["From camera roll", "to collage."], sub: "Pick photos and videos, choose a layout, share", bg: P.peach, hl: P.coral },
  moments: { title: ["A collage for", "every moment."], sub: "Friends · Food · Pets · Family", bg: P.butter, hl: P.pink },
};

/** Grid paper (scrapbook) or soft dots (others) over the pastel colour. */
const Paper: React.FC<{ d: PastelDesign; w: number; h: number }> = ({ d, w, h }) => {
  const g = Math.min(w, h) / 22;
  const bg = COPY[d].bg;
  const pattern =
    d === "scrapbook"
      ? `linear-gradient(rgba(43,35,64,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(43,35,64,0.07) 1px, transparent 1px)`
      : `radial-gradient(rgba(255,255,255,0.75) ${g * 0.09}px, transparent ${g * 0.1}px)`;
  return <AbsoluteFill style={{ background: bg, backgroundImage: pattern, backgroundSize: `${g}px ${g}px` }} />;
};

const Brand: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "flex", alignItems: "center", gap: s * 0.4, fontFamily: DISPLAY, fontWeight: 700, fontSize: s, color: P.ink, whiteSpace: "nowrap" }}>
    <AppIcon size={s * 1.6} />
    {APP_NAME}
  </div>
);

const Cta: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "inline-block", padding: `${s * 0.42}px ${s * 1}px`, borderRadius: 999, background: P.ink, color: "#fff", fontFamily: DISPLAY, fontWeight: 700, fontSize: s, whiteSpace: "nowrap", boxShadow: `0 ${s * 0.18}px 0 ${P.pink}` }}>Download free</div>
);

const Title: React.FC<{ d: PastelDesign; size: number; align: "left" | "center"; sub: boolean }> = ({ d, size, align, sub }) => {
  const t = COPY[d];
  return (
    <div style={{ textAlign: align, color: P.ink }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: size, lineHeight: 1.05, letterSpacing: -size * 0.01 }}>
        {t.title[0]}
        <br />
        <span style={{ color: t.hl, backgroundImage: `linear-gradient(transparent 62%, ${P.butterDeep}88 62%, ${P.butterDeep}88 92%, transparent 92%)`, padding: `0 ${size * 0.08}px` }}>{t.title[1]}</span>
      </div>
      {sub ? <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: size * 0.36, marginTop: size * 0.3, opacity: 0.8 }}>{t.sub}</div> : null}
    </div>
  );
};

export const Pastel: React.FC<{ design: PastelDesign; withText: boolean; w: number; h: number }> = ({ design, withText, w, h }) => {
  const r = w / h;
  const tall = r < 0.7;
  const wide = r >= 1.4;
  // Pick the visual's own box for this size.
  let vw: number, vh: number, Visual: React.FC<{ s: number }>;
  if (design === "scrapbook") {
    const t = tall || (!wide && r < 0.9);
    vw = t ? 900 : 1100;
    vh = t ? 1150 : 700;
    Visual = ({ s }) => <ScrapbookVisual s={s} tall={t} />;
  } else if (design === "roll") {
    const t = tall || (!wide && r < 0.9);
    vw = t ? 900 : 1150;
    vh = t ? 1250 : 700;
    Visual = ({ s }) => <RollVisual s={s} tall={t} />;
  } else {
    const row = wide && !withText;
    vw = row ? 1500 : 1000;
    vh = row ? 520 : 1000;
    Visual = ({ s }) => <MomentsVisual s={s} row={row} />;
  }
  const fit = (bw: number, bh: number) => Math.min(bw / vw, bh / vh);

  // Landscape 1.91:1: text left, picture right (clean: picture centred, brand top-left)
  if (wide) {
    const s = withText ? fit(w * 0.5, h * 0.9) : fit(w * 0.9, h * 0.8);
    return (
      <AbsoluteFill>
        <Paper d={design} w={w} h={h} />
        <div style={{ position: "absolute", ...(withText ? { right: w * 0.03 } : { left: (w - vw * s) / 2 }), top: (h - vh * s) / 2 + (withText ? 0 : h * 0.06) }}>
          <Visual s={s} />
        </div>
        {withText ? (
          <div style={{ position: "absolute", left: w * 0.05, top: 0, bottom: 0, width: w * 0.44, display: "flex", flexDirection: "column", justifyContent: "center", gap: h * 0.055 }}>
            <Brand s={h * 0.05} />
            <Title d={design} size={h * 0.088} align="left" sub />
            <div><Cta s={h * 0.044} /></div>
          </div>
        ) : (
          <div style={{ position: "absolute", left: w * 0.03, top: h * 0.04 }}><Brand s={h * 0.04} /></div>
        )}
      </AbsoluteFill>
    );
  }

  // Square, 4:5 and 9:16: brand + title on top, picture below, CTA at the bottom on 9:16
  const top = withText ? h * (tall ? 0.27 : r < 0.9 ? 0.31 : 0.3) : h * 0.11;
  const bottom = tall && withText ? h * 0.13 : h * 0.035;
  const s = fit(w * 0.94, h - top - bottom);
  return (
    <AbsoluteFill>
      <Paper d={design} w={w} h={h} />
      <div style={{ position: "absolute", left: 0, right: 0, top: h * (tall ? 0.055 : 0.045), display: "flex", flexDirection: "column", alignItems: "center", gap: w * 0.03 }}>
        <Brand s={w * 0.045} />
        {withText ? <Title d={design} size={w * (tall ? 0.078 : 0.07)} align="center" sub={r < 0.9} /> : null}
      </div>
      <div style={{ position: "absolute", left: (w - vw * s) / 2, top: top + (h - top - bottom - vh * s) / 2 }}>
        <Visual s={s} />
      </div>
      {withText && tall ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: h * 0.045, display: "flex", justifyContent: "center" }}>
          <Cta s={w * 0.047} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
