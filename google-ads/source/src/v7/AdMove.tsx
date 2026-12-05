import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFont as unbounded } from "@remotion/google-fonts/Unbounded";
import type { PhotoKind } from "../ad/TripPhoto";
import { C, clamp, fontFamily } from "../ad/theme";
import { ip, POP, pulse } from "../ad5/kit";
import { AppIcon, Clip, NAME, Still, StoreBadge } from "../motion/kit";
import raw from "../data/v7-words.json";

/**
 * v7 "Made to move" (~21 s, voice: public/audio/vo-move-v7.mp3, ElevenLabs "Kristen - Natural Upbeat").
 * The whole app in one short ad, not just collages: photos + videos together, a motion template that comes alive,
 * a collage with clips playing next to photos, a carousel whose pictures cross the slide seams, then the end card.
 * Every scene is laid out once in a 1000-unit "hero" box that each format (9:16, 1:1, 16:9) places and scales.
 */
const WORDS = raw as Caption[];
const DISPLAY = unbounded("normal", { weights: ["600", "800", "900"], subsets: ["latin"] }).fontFamily;

const VS = 6;
const at = (s: number) => VS + Math.round(s * 30);
const B = {
  photos: at(0.16),
  videos: at(0.96),
  both: at(2.16),
  pick: at(3.04),
  drop: at(4.64),
  vids: at(5.88),
  watch: at(6.48),
  alive: at(7.44),
  make: at(8.64),
  clips: at(9.76),
  photos2: at(11.28),
  car: at(12.24),
  flow: at(13.4),
  slide: at(14.56),
  name: at(15.7),
  tag: at(17.2),
  move: at(19.36),
};
export const MOVE_TOTAL = at(20.0) + 30;

// ------------------------------------------------------------------ layout

type Kind = "v" | "s" | "l";
const useStage = () => {
  const { width: w, height: h } = useVideoConfig();
  const kind: Kind = h > w ? "v" : w === h ? "s" : "l";
  const u = Math.min(w, h) / 1080;
  const hero = kind === "v" ? { cx: w / 2, cy: h * 0.5, size: w * 0.94 } : kind === "s" ? { cx: w / 2, cy: h * 0.56, size: h * 0.74 } : { cx: w * 0.68, cy: h * 0.5, size: h * 0.92 };
  return { w, h, kind, u, hero };
};

/** The 1000 x 1000 design box every scene draws in. */
const Hero: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { hero } = useStage();
  const k = hero.size / 1000;
  return (
    <div style={{ position: "absolute", left: hero.cx - 500, top: hero.cy - 500, width: 1000, height: 1000, scale: String(k) }}>
      {children}
    </div>
  );
};

/** A full-frame scene that opens with a circle growing from the hero's centre. */
const Scene: React.FC<{ from: number; bg: string; first?: boolean; children: React.ReactNode }> = ({ from, bg, first, children }) => {
  const f = useCurrentFrame();
  const { hero, w, h } = useStage();
  const r = first ? 150 : ip(f, from, from + 10, 0, 150, Easing.bezier(0.6, 0, 0.3, 1));
  return (
    <AbsoluteFill style={{ background: bg, clipPath: `circle(${r}% at ${(hero.cx / w) * 100}% ${(hero.cy / h) * 100}%)`, overflow: "hidden" }}>
      {children}
    </AbsoluteFill>
  );
};

/** The section label ("✨ Motion templates"), above the hero (left column in landscape). */
const Section: React.FC<{ at: number; children: React.ReactNode; bg: string; color: string }> = ({ at: t, children, bg, color }) => {
  const f = useCurrentFrame();
  const { kind, u, h, w } = useStage();
  const a = ip(f, t, t + 10, 0, 1, POP);
  const pos: React.CSSProperties =
    kind === "v" ? { top: 150 * u, left: 0, right: 0, justifyContent: "center" } : kind === "s" ? { top: 40 * u, left: 0, right: 0, justifyContent: "center" } : { top: h * 0.2, left: w * 0.06, justifyContent: "flex-start" };
  return (
    <div style={{ position: "absolute", display: "flex", ...pos }}>
      <div style={{ padding: `${16 * u}px ${36 * u}px`, borderRadius: 60 * u, background: bg, color, fontFamily: DISPLAY, fontWeight: 800, fontSize: (kind === "s" ? 44 : 54) * u, letterSpacing: -1, whiteSpace: "nowrap", scale: String(0.6 + 0.4 * a), opacity: Math.min(1, a * 2), translate: `0 ${(1 - a) * -40 * u}px`, boxShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.18)` }}>
        {children}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ shared pieces

type Rect = [number, number, number, number];
type Pic = { kind: PhotoKind; video?: boolean };

const CARD = { l: 120, t: 25, w: 760, h: 950 };

/** A rect given as 0..1 fractions of the card, inset for the gap. */
const box = ([x, y, w, h]: Rect, gap = 14, W = CARD.w, H = CARD.h) => {
  const iw = W - gap * 2;
  const ih = H - gap * 2;
  return {
    left: gap + x * iw + (x > 0 ? gap / 2 : 0),
    top: gap + y * ih + (y > 0 ? gap / 2 : 0),
    width: w * iw - (x > 0 ? gap / 2 : 0) - (x + w < 0.999 ? gap / 2 : 0),
    height: h * ih - (y > 0 ? gap / 2 : 0) - (y + h < 0.999 ? gap / 2 : 0),
  };
};

const Media: React.FC<{ p: Pic; f: number; seed: number; zoom?: number }> = ({ p, f, seed, zoom = 1 }) =>
  p.video ? <Clip kind={p.kind} f={f} seed={seed} u={2.4} zoom={zoom} /> : <Still kind={p.kind} zoom={1.04 * zoom} />;

const Tag: React.FC<{ a: number; video?: boolean; children: React.ReactNode }> = ({ a, video, children }) => (
  <div style={{ position: "absolute", right: 14, bottom: 22, padding: "8px 18px", borderRadius: 30, background: video ? C.pink : "#fff", color: video ? "#fff" : C.ink, fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, scale: String(a), opacity: Math.min(1, a * 2), boxShadow: "0 6px 16px rgba(0,0,0,0.25)" }}>
    {children}
  </div>
);

// ------------------------------------------------------------------ 1. photos? videos? use both!

const PHOTOS: PhotoKind[] = ["santorini-sunset", "positano", "pizza"];
const VIDEOS: PhotoKind[] = ["golden-wave", "turquoise", "aurora-reine"];

const Both: React.FC = () => {
  const f = useCurrentFrame();
  const merge = ip(f, B.both - 2, B.both + 14, 0, 1, Easing.bezier(0.2, 1.2, 0.4, 1));
  const plus = ip(f, B.both, B.both + 10, 0, 1, POP);
  const label = (t: number) => ip(f, t, t + 10, 0, 1, POP);
  const card = (k: PhotoKind, i: number, video: boolean) => {
    const side = video ? 1 : -1;
    const t0 = (video ? B.videos : B.photos) - 6 + i * 3;
    const a = ip(f, t0, t0 + 12, 0, 1, POP);
    // stacks: one each side; merged: an interleaved fan across the middle
    const sx = 500 + side * 245 + (i - 1) * 22;
    const sy = 470 + (i - 1) * 26;
    const slot = video ? i * 2 + 1 : i * 2;
    const fx = 500 + (slot - 2.5) * 108;
    const fy = 500 + Math.abs(slot - 2.5) * 22;
    const x = sx + (fx - sx) * merge;
    const y = sy + (fy - sy) * merge;
    const rot = (1 - merge) * (side * 6 + (i - 1) * 7) + merge * (slot - 2.5) * 8;
    return (
      <div key={`${k}`} style={{ position: "absolute", left: x - 140, top: y - 185, width: 280, height: 370, borderRadius: 26, overflow: "hidden", border: "8px solid #fff", boxShadow: "0 24px 50px rgba(43,20,92,0.35)", rotate: `${rot}deg`, scale: String(a), opacity: Math.min(1, a * 3), zIndex: merge > 0.5 ? slot : i }}>
        {video ? <Clip kind={k} f={f} seed={i} u={2} /> : <Still kind={k} />}
      </div>
    );
  };
  const lp = label(B.photos);
  const lv = label(B.videos);
  return (
    <Hero>
      {PHOTOS.map((k, i) => card(k, i, false))}
      {VIDEOS.map((k, i) => card(k, i, true))}
      <div style={{ position: "absolute", left: 255 - 150, top: 770, width: 300, textAlign: "center", fontFamily: DISPLAY, fontWeight: 900, fontSize: 56, color: C.purple, scale: String(lp), opacity: Math.min(1, lp * 2) * (1 - merge) }}>PHOTOS</div>
      <div style={{ position: "absolute", left: 745 - 150, top: 770, width: 300, textAlign: "center", fontFamily: DISPLAY, fontWeight: 900, fontSize: 56, color: C.pink, scale: String(lv), opacity: Math.min(1, lv * 2) * (1 - merge) }}>VIDEOS</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 750, display: "flex", justifyContent: "center", zIndex: 20 }}>
        <div style={{ padding: "18px 56px", borderRadius: 30, background: C.teal, color: "#fff", fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, border: "8px solid #fff", rotate: `${-6 + (1 - plus) * 18}deg`, scale: String(2.2 - 1.2 * plus), opacity: Math.min(1, plus * 3), boxShadow: "0 20px 50px rgba(0,0,0,0.3)" }}>BOTH!</div>
      </div>
    </Hero>
  );
};

// ------------------------------------------------------------------ 2. motion template comes alive

const TEMPLATES: { name: string; bg: string; ink: string; cells: Rect[] }[] = [
  { name: "Party starter", bg: "#FF4FA0", ink: "#fff", cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 1, 0.5]] },
  { name: "Beach day", bg: "#19C6D1", ink: "#fff", cells: [[0, 0, 1, 0.6], [0, 0.6, 0.5, 0.4], [0.5, 0.6, 0.5, 0.4]] },
  { name: "Birthday bash", bg: "#FFC23C", ink: "#3B1F00", cells: [[0, 0, 0.6, 1], [0.6, 0, 0.4, 0.5], [0.6, 0.5, 0.4, 0.5]] },
  { name: "Wanderlust", bg: "#2E8B57", ink: "#F7E9C8", cells: [[0, 0, 1, 0.58], [0, 0.58, 0.5, 0.42], [0.5, 0.58, 0.5, 0.42]] },
  { name: "Date night", bg: "#8C1A44", ink: "#FFD3DC", cells: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  { name: "Just married", bg: "#F5EDE1", ink: "#6B4E3D", cells: [[0, 0, 1, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
];
const PICKED = 3; // Wanderlust
const FILL: Pic[] = [{ kind: "golden-wave", video: true }, { kind: "positano" }, { kind: "alpine-lake", video: true }];
const ALIVE_CELLS: Rect[] = [[0, 0, 0.55, 0.5], [0.55, 0, 0.45, 0.62], [0, 0.5, 0.55, 0.5], [0.55, 0.62, 0.45, 0.38]];
const ALIVE_PICS: Pic[] = [...FILL, { kind: "santorini-domes" }];

const Template: React.FC = () => {
  const f = useCurrentFrame();
  // grid of templates -> the picked one grows into the big card
  const grow = ip(f, B.pick + 18, B.pick + 34, 0, 1, Easing.bezier(0.6, 0, 0.2, 1));
  const tap = pulse(f, B.pick + 12, 10);
  const t = TEMPLATES[PICKED];
  const cols = 3;
  const tw = 270;
  const th = 340;
  return (
    <Hero>
      {TEMPLATES.map((tp, i) => {
        if (i === PICKED) return null;
        const a = ip(f, B.pick - 6 + i * 2, B.pick + 6 + i * 2, 0, 1, POP);
        const x = 60 + (i % cols) * (tw + 35);
        const y = 120 + Math.floor(i / cols) * (th + 40);
        return (
          <div key={tp.name} style={{ position: "absolute", left: x, top: y, width: tw, height: th, borderRadius: 26, background: tp.bg, padding: 12, boxSizing: "border-box", scale: String(a * (1 - 0.3 * grow)), opacity: Math.min(1, a * 2) * (1 - grow) }}>
            <div style={{ position: "relative", width: "100%", height: th - 70 }}>
              {tp.cells.map((c, k) => (
                <div key={k} style={{ position: "absolute", ...box(c, 6, tw - 24, th - 70), borderRadius: 12, background: "rgba(255,255,255,0.28)", border: "3px dashed rgba(255,255,255,0.75)", boxSizing: "border-box" }} />
              ))}
            </div>
            <div style={{ marginTop: 12, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 28, color: tp.ink }}>{tp.name}</div>
          </div>
        );
      })}
      {(() => {
        // the picked template: small tile -> big card
        const a = ip(f, B.pick - 6 + PICKED * 2, B.pick + 6 + PICKED * 2, 0, 1, POP);
        const sx = 60 + (PICKED % cols) * (tw + 35);
        const sy = 120 + Math.floor(PICKED / cols) * (th + 40);
        const L = sx + (CARD.l - sx) * grow;
        const T = sy + (CARD.t - sy) * grow;
        const W = tw + (CARD.w - tw) * grow;
        const H = th + (CARD.h - th) * grow;
        const inner = H - 70 * (1 - grow) - 24;
        const iw = W - 24;
        // after "watch it come alive": the template plays, its layout changes and every picture re-enters
        const play = ip(f, B.watch + 4, B.watch + 12);
        const morph = ip(f, B.alive - 2, B.alive + 12, 0, 1, Easing.bezier(0.2, 1.3, 0.4, 1));
        const cells = morph > 0 ? ALIVE_CELLS : t.cells;
        const prog = ip(f, B.watch + 8, B.make, 0, 1, (x) => x);
        return (
          <div style={{ position: "absolute", left: L, top: T, width: W, height: H, borderRadius: 26 + 14 * grow, background: t.bg, padding: 12, boxSizing: "border-box", scale: String(a * (1 - 0.06 * tap)), boxShadow: `0 ${40 * grow}px ${90 * grow}px rgba(0,0,0,0.4)`, zIndex: 5 }}>
            <div style={{ position: "relative", width: iw, height: inner }}>
              {cells.map((c, k) => {
                const r = box(c, 10, iw, inner);
                const p: Pic | undefined = morph > 0 ? ALIVE_PICS[k] : FILL[k];
                const fly = p ? ip(f, B.drop + k * 6, B.drop + k * 6 + 12, 0, 1, Easing.bezier(0.2, 1.3, 0.4, 1)) : 0;
                // re-entrances while playing: zoom from blur, then the morph pops the new layout in
                const re = morph > 0 ? ip(f, B.alive + k * 3, B.alive + k * 3 + 12, 0, 1, POP) : ip(f, B.watch + 10 + k * 4, B.watch + 22 + k * 4, 0, 1, Easing.bezier(0.16, 1, 0.3, 1));
                const zoomIn = play > 0 ? 1 + (1 - re) * 0.6 : 1;
                const blur = play > 0 && morph === 0 ? (1 - re) * 12 : 0;
                const from: [number, number] = [k % 2 ? 700 : -700, k < 1 ? -500 : 600];
                return (
                  <React.Fragment key={k}>
                    <div style={{ position: "absolute", ...r, borderRadius: 18, border: "4px dashed rgba(247,233,200,0.8)", boxSizing: "border-box", opacity: grow * (1 - fly) }} />
                    {p ? (
                      <div style={{ position: "absolute", ...r, borderRadius: 18, overflow: "hidden", translate: `${(1 - fly) * from[0]}px ${(1 - fly) * from[1]}px`, rotate: `${(1 - fly) * (k % 2 ? 20 : -20) + (morph > 0 ? (1 - re) * (k % 2 ? 90 : -90) : 0)}deg`, opacity: Math.min(1, fly * 4), filter: blur ? `blur(${blur}px)` : undefined, scale: String(morph > 0 ? 0.3 + 0.7 * re : 1) }}>
                        <div style={{ position: "absolute", inset: 0, scale: String(zoomIn) }}>
                          <Media p={p} f={f} seed={k} />
                        </div>
                      </div>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 14 + 10 * grow, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 28 + 14 * grow, color: t.ink, opacity: 1 - play }}>{t.name}</div>
            {/* playback bar while it plays */}
            <div style={{ position: "absolute", left: 30, right: 30, bottom: 26, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.3)", opacity: play }}>
              <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 5, background: "#F7E9C8" }} />
            </div>
          </div>
        );
      })()}
      {/* the finger tapping the template, then the play button */}
      <div style={{ position: "absolute", left: 60 + (PICKED % 3) * 305 + tw / 2 - 30, top: 120 + (th + 40) + th / 2 - 30, width: 60, height: 60, borderRadius: 30, background: "rgba(255,255,255,0.85)", boxShadow: "0 0 0 12px rgba(255,255,255,0.25)", opacity: ip(f, B.pick + 4, B.pick + 9) * (1 - ip(f, B.pick + 16, B.pick + 20)), scale: String(1 - 0.15 * tap), zIndex: 9 }} />
      {(() => {
        const a = ip(f, B.watch - 2, B.watch + 6, 0, 1, POP) * (1 - ip(f, B.watch + 6, B.watch + 11));
        return (
          <div style={{ position: "absolute", left: 500 - 90, top: 500 - 90, width: 180, height: 180, borderRadius: 90, background: "rgba(255,255,255,0.92)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, color: "#2E8B57", scale: String(a), opacity: a, zIndex: 9, boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
            <span style={{ marginLeft: 16 }}>▶</span>
          </div>
        );
      })()}
      <Sparkles from={B.alive} />
    </Hero>
  );
};

const Sparkles: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const t = f - from;
  if (t < 0) return null;
  return (
    <>
      {Array.from({ length: 14 }).map((_, i) => {
        const ang = (i / 14) * Math.PI * 2;
        const d = 380 + t * 9 + (i % 3) * 40;
        const o = Math.max(0, 1 - t / 26);
        return <div key={i} style={{ position: "absolute", left: 500 + Math.cos(ang) * d - 22, top: 500 + Math.sin(ang) * d * 1.15 - 22, fontSize: 44 + (i % 3) * 14, color: i % 2 ? "#FFE14D" : "#fff", opacity: o, rotate: `${t * 8 + i * 30}deg`, zIndex: 10 }}>✦</div>;
      })}
    </>
  );
};

// ------------------------------------------------------------------ 3. collage: clips play next to photos

const COLLAGE: Rect[] = [
  [0, 0, 0.58, 0.42],
  [0.58, 0, 0.42, 0.3],
  [0.58, 0.3, 0.42, 0.4],
  [0, 0.42, 0.58, 0.58],
  [0.58, 0.7, 0.42, 0.3],
];
const COLLAGE_PICS: Pic[] = [{ kind: "amalfi" }, { kind: "turquoise", video: true }, { kind: "breakfast" }, { kind: "venice-canal", video: true }, { kind: "balloons" }];

const Collage: React.FC = () => {
  const f = useCurrentFrame();
  const land = ip(f, B.make - 6, B.make + 8, 0, 1, POP);
  return (
    <Hero>
      <div style={{ position: "absolute", left: CARD.l, top: CARD.t, width: CARD.w, height: CARD.h, borderRadius: 40, background: "#fff", boxShadow: "0 40px 90px rgba(120,40,20,0.35)", scale: String(0.85 + 0.15 * land), rotate: `${(1 - land) * -8 + 1.5}deg`, opacity: Math.min(1, land * 3) }}>
        {COLLAGE.map((c, i) => {
          const r = box(c);
          const t0 = B.make + i * 3;
          const p = ip(f, t0 - 4, t0 + 9, 0, 1, POP);
          const p2 = COLLAGE_PICS[i];
          const tag = ip(f, (p2.video ? B.clips : B.photos2) + (i % 2) * 3, (p2.video ? B.clips : B.photos2) + 10 + (i % 2) * 3, 0, 1, POP);
          const glow = p2.video ? ip(f, B.clips, B.clips + 8) : 0;
          return (
            <div key={i} style={{ position: "absolute", ...r, borderRadius: 26, overflow: "hidden", scale: String(0.4 + 0.6 * p), opacity: Math.min(1, p * 3), boxShadow: glow ? `0 0 0 ${6 * glow}px ${C.pink}, 0 0 ${40 * glow}px ${C.pink}` : undefined }}>
              <Media p={p2} f={f} seed={i} />
              <Tag a={tag} video={p2.video}>{p2.video ? "▶ VIDEO" : "📷 PHOTO"}</Tag>
            </div>
          );
        })}
      </div>
    </Hero>
  );
};

// ------------------------------------------------------------------ 4. carousel: pictures cross every seam

/** One wide design of 4 slides (each 400 x 500), pictures laid across the seams like the app's Flow layout. */
const STRIP: { r: Rect; kind: PhotoKind }[] = [
  { r: [20, 30, 520, 440], kind: "santorini-sunset" },
  { r: [560, 30, 360, 205], kind: "overwater" },
  { r: [560, 255, 520, 215], kind: "balloons-valley" },
  { r: [940, 30, 640, 205], kind: "aurora-reine" },
  { r: [1100, 255, 480, 215], kind: "golden-palms" },
];

const Strip: React.FC<{ seams: number }> = ({ seams }) => (
  <div style={{ position: "relative", width: 1600, height: 500, background: "linear-gradient(90deg, #FFF4E6, #FDE8F1 50%, #E9F1FF)" }}>
    {STRIP.map(({ r: [x, y, w, h], kind }) => (
      <div key={kind} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 16, overflow: "hidden" }}>
        <Still kind={kind} />
      </div>
    ))}
    {[400, 800, 1200].map((x) => (
      <div key={x} style={{ position: "absolute", left: x - 3, top: -30, height: 560, width: 0, borderLeft: "6px dashed #fff", opacity: seams, filter: "drop-shadow(0 0 4px rgba(0,0,0,0.5))" }} />
    ))}
  </div>
);

const Carousel: React.FC = () => {
  const f = useCurrentFrame();
  const appear = ip(f, B.car - 4, B.car + 10, 0, 1, POP);
  // zoomed out (whole design) -> into slide 1 -> swipe 2, 3, 4
  const zp = ip(f, B.flow - 2, B.flow + 12, 0, 1, Easing.bezier(0.6, 0, 0.2, 1));
  const s = ip(f, B.flow + 14, B.flow + 24, 0, 1, Easing.bezier(0.5, 0, 0.2, 1)) + ip(f, B.slide - 2, B.slide + 8, 0, 1, Easing.bezier(0.5, 0, 0.2, 1)) + ip(f, B.slide + 14, B.slide + 24, 0, 1, Easing.bezier(0.5, 0, 0.2, 1));
  const z = 0.6 + (1.6 - 0.6) * zp;
  const c = 800 + (200 + 400 * s - 800) * zp;
  const left = 500 - c * z;
  const frameO = ip(f, B.flow + 4, B.flow + 12);
  const swipe = (t: number) => (f >= t - 6 && f <= t + 10 ? { o: ip(f, t - 6, t - 2) * (1 - ip(f, t + 6, t + 10)), x: 760 - ip(f, t - 2, t + 8) * 420 } : null);
  const fingers = [B.flow + 14, B.slide - 2, B.slide + 14].map(swipe).find(Boolean);
  const slideNo = Math.min(4, Math.round(s) + 1);
  return (
    <Hero>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1000, height: 1000, opacity: Math.min(1, appear * 2), scale: String(0.8 + 0.2 * appear) }}>
        {/* the post frame around one slide */}
        <div style={{ position: "absolute", left: 160, top: 20, width: 680, height: 950, borderRadius: 40, background: "#fff", opacity: frameO, boxShadow: "0 40px 90px rgba(20,40,100,0.35)" }}>
          <div style={{ position: "absolute", left: 28, top: 22, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: `linear-gradient(135deg, ${C.purple}, ${C.pink})` }} />
            <div style={{ fontFamily, fontWeight: 800, fontSize: 28, color: C.ink }}>my.trip</div>
          </div>
          <div style={{ position: "absolute", right: 28, top: 26, padding: "4px 16px", borderRadius: 20, background: "rgba(30,20,56,0.75)", color: "#fff", fontFamily, fontWeight: 800, fontSize: 24 }}>{slideNo}/4</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center", gap: 12 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: i === slideNo - 1 ? C.blue : "#D5D8E2" }} />
            ))}
          </div>
        </div>
        {/* the design itself; clipped to the slide once zoomed in */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1000, height: 1000, clipPath: `inset(${100 * zp}px ${180 * zp}px ${100 * zp}px ${180 * zp}px round ${8 * zp}px)` }}>
          <div style={{ position: "absolute", left, top: 500 - 250 * z, width: 1600, height: 500, scale: String(z), transformOrigin: "0 0" }}>
            <Strip seams={1 - zp} />
          </div>
        </div>
        {/* slide numbers under the zoomed-out design */}
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 500 - 480 + i * 240 + 120 - 30, top: 500 + 150 + 30, width: 60, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 34, color: "#fff", opacity: (1 - zp) * appear }}>{i + 1}</div>
        ))}
        {fingers ? <div style={{ position: "absolute", left: fingers.x, top: 600, width: 64, height: 64, borderRadius: 32, background: "rgba(255,255,255,0.85)", boxShadow: "0 0 0 12px rgba(255,255,255,0.3), 0 8px 20px rgba(0,0,0,0.3)", opacity: fingers.o, zIndex: 9 }} /> : null}
      </div>
    </Hero>
  );
};

// ------------------------------------------------------------------ end card

const ORBIT: PhotoKind[] = ["santorini-sunset", "golden-wave", "positano", "turquoise", "amalfi", "aurora-reine", "balloons", "venice-canal"];

const End: React.FC = () => {
  const f = useCurrentFrame();
  const { w, h, u, kind } = useStage();
  const icon = ip(f, B.name - 4, B.name + 8, 0, 1, POP);
  const name = ip(f, B.name, B.name + 12, 0, 1, POP);
  const tag = ip(f, B.tag, B.tag + 10, 0, 1, POP);
  const badge = ip(f, B.tag + 10, B.tag + 22, 0, 1, POP);
  const t = f - B.name;
  const cy = kind === "l" ? h * 0.47 : h * 0.46;
  return (
    <Scene from={B.name - 4} bg={`linear-gradient(150deg, ${C.purple} 0%, ${C.purpleDeep} 45%, ${C.pink} 100%)`}>
      {ORBIT.map((k, i) => {
        const a = (i / ORBIT.length) * Math.PI * 2 + t / 30;
        const rx = (kind === "l" ? 640 : kind === "s" ? 470 : 420) * u;
        const ry = (kind === "l" ? 380 : kind === "s" ? 450 : 700) * u;
        const ts = kind === "s" ? 0.75 : 1;
        const s = ip(f, B.name + i * 2, B.name + i * 2 + 12, 0, 1, POP);
        return (
          <div key={k} style={{ position: "absolute", left: w / 2 + Math.cos(a) * rx - 60 * u, top: cy + Math.sin(a) * ry - 75 * u, width: 120 * u, height: 150 * u, borderRadius: 22 * u, border: `${6 * u}px solid #fff`, overflow: "hidden", rotate: `${Math.sin(a) * 16}deg`, scale: String(s * ts), opacity: 0.85, boxShadow: "0 16px 30px rgba(0,0,0,0.25)" }}>
            {i % 2 ? <Clip kind={k} f={f} seed={i} badge={false} /> : <Still kind={k} small />}
          </div>
        );
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 0, translate: `0 ${(cy - h / 2) * 0.3}px` }}>
        <div style={{ scale: String(icon), rotate: `${(1 - icon) * -30}deg` }}>
          <AppIcon size={200 * u} />
        </div>
        <div style={{ marginTop: 34 * u, fontFamily: DISPLAY, fontWeight: 900, fontSize: 100 * u, color: "#fff", letterSpacing: -3 * u, scale: String(0.6 + 0.4 * name), opacity: Math.min(1, name * 2), whiteSpace: "nowrap" }}>{NAME}</div>
        <div style={{ marginTop: 18 * u, fontFamily: DISPLAY, fontWeight: 800, fontSize: 50 * u, color: "#fff", textAlign: "center", lineHeight: 1.2, opacity: Math.min(1, tag * 2), translate: `0 ${(1 - tag) * 30 * u}px` }}>
          Photos + videos,
          <br />
          made to <span style={{ color: "#FFE14D" }}>move.</span>
        </div>
        <div style={{ marginTop: 22 * u, display: "flex", gap: 14 * u, opacity: Math.min(1, tag * 2) }}>
          {["Motion templates", "Collages", "Carousels"].map((x) => (
            <div key={x} style={{ padding: `${8 * u}px ${20 * u}px`, borderRadius: 30 * u, border: `${3 * u}px solid rgba(255,255,255,0.7)`, color: "#fff", fontFamily, fontWeight: 800, fontSize: 28 * u, whiteSpace: "nowrap" }}>{x}</div>
          ))}
        </div>
        <div style={{ marginTop: 40 * u, scale: String(0.6 + 0.4 * badge), opacity: Math.min(1, badge * 2) }}>
          <StoreBadge u={1.05 * u} />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

// ------------------------------------------------------------------ captions

/** A short line at a time; the spoken word gets a yellow highlighter. Bottom in 9:16 and 1:1, left column in 16:9. */
const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const { kind, u, w, h } = useStage();
  const ms = ((f - VS) / 30) * 1000;
  const pages: Caption[][] = [];
  let cur: Caption[] = [];
  const max = kind === "l" ? 4 : 3;
  WORDS.forEach((wd, i) => {
    cur.push(wd);
    if (/[.?!,]$/.test(wd.text) || cur.length >= max || i === WORDS.length - 1) {
      pages.push(cur);
      cur = [];
    }
  });
  const page = pages.find((p, i) => ms >= p[0].startMs - 60 && ms < (pages[i + 1] ? pages[i + 1][0].startMs - 60 : p[p.length - 1].endMs + 500));
  if (!page || f >= B.name - 4) return null;
  const p0 = VS + ((page[0].startMs - 60) / 1000) * 30;
  const a = ip(f, p0, p0 + 7, 0, 1, POP);
  const size = (kind === "l" ? 78 : kind === "s" ? 56 : 66) * u;
  const pos: React.CSSProperties =
    kind === "v" ? { top: 1640 * u, left: 0, right: 0, justifyContent: "center" } : kind === "s" ? { bottom: 26 * u, left: 0, right: 0, justifyContent: "center" } : { top: h * 0.36, left: w * 0.06, width: w * 0.34, justifyContent: "flex-start" };
  return (
    <div style={{ position: "absolute", display: "flex", zIndex: 30, ...pos, scale: String(0.85 + 0.15 * a), opacity: Math.min(1, a * 2), transformOrigin: kind === "l" ? "0 50%" : "50% 50%" }}>
      <div style={{ display: "flex", justifyContent: kind === "l" ? "flex-start" : "center", flexWrap: "wrap", gap: 6 * u, padding: `${10 * u}px ${18 * u}px`, borderRadius: 28 * u, background: "rgba(22,12,44,0.66)", maxWidth: kind === "l" ? w * 0.34 : 1000 * u }}>
        {page.map((wd) => {
          const on = ms >= wd.startMs - 40 && ms < wd.endMs + 120;
          return (
            <div key={wd.startMs} style={{ position: "relative", isolation: "isolate", padding: `${6 * u}px ${14 * u}px`, fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: on ? C.ink : "#fff" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 14 * u, background: "#FFE14D", rotate: "-2deg", scale: on ? "1" : "0", zIndex: -1 }} />
              <span style={{ position: "relative" }}>{wd.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ the ad

export const AdMove: React.FC<{ voice?: boolean }> = ({ voice = true }) => (
  <AbsoluteFill style={{ fontFamily, background: "#000" }}>
    <Sequence durationInFrames={B.pick + 10} name="1 Photos + videos">
      <Scene from={0} first bg="radial-gradient(circle at 50% 45%, #FFFFFF 0%, #F6F1FD 45%, #E3D8F6 100%)">
        <Section at={2} bg={C.ink} color="#fff">📷 Photos + 🎬 Videos</Section>
        <Both />
      </Scene>
    </Sequence>
    <Sequence durationInFrames={B.make + 10} name="2 Motion template">
      <Scene from={B.pick - 4} bg="radial-gradient(circle at 50% 50%, #3B2A7A 0%, #1E1438 80%)">
        <Section at={B.pick} bg="#FFE14D" color={C.ink}>✨ Motion templates</Section>
        <Template />
      </Scene>
    </Sequence>
    <Sequence durationInFrames={B.car + 10} name="3 Collage">
      <Scene from={B.make - 4} bg="linear-gradient(160deg, #FFB199 0%, #F2795B 55%, #E0457B 100%)">
        <Section at={B.make} bg="#fff" color={C.pink}>🧩 Collages</Section>
        <Collage />
      </Scene>
    </Sequence>
    <Sequence durationInFrames={B.name + 10} name="4 Carousel">
      <Scene from={B.car - 4} bg="linear-gradient(170deg, #6FB6FF 0%, #3F6DB5 70%, #2B4C8C 100%)">
        <Section at={B.car} bg="#fff" color={C.blue}>🎠 Carousels</Section>
        <Carousel />
      </Scene>
    </Sequence>
    <Sequence name="End card">
      <End />
    </Sequence>
    <Subs />
    {voice ? (
      <Sequence from={VS} name="Voiceover">
        <Audio src={staticFile("audio/vo-move-v7.mp3")} volume={1} />
      </Sequence>
    ) : null}
    <Audio src={staticFile("audio/music.mp3")} name="Music" volume={(f) => interpolate(f, [0, 6, B.name, MOVE_TOTAL - 18, MOVE_TOTAL], [0, voice ? 0.2 : 0.6, voice ? 0.22 : 0.6, voice ? 0.3 : 0.6, 0], clamp)} />
  </AbsoluteFill>
);
