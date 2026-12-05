import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as unbounded } from "@remotion/google-fonts/Unbounded";
import type { PhotoKind } from "../ad/TripPhoto";
import { APP_NAME, C, fontFamily } from "../ad/theme";
import { AppIcon, Clip, Still } from "../motion/kit";

/**
 * v4 image assets (Dec 2026): picture-first designs without phone mock-ups, matching the v7 "Made to move" video.
 *   move: three cards, a motion template, a collage with playing videos and a carousel crossing its seams
 *   mix:  one big collage, two videos and two photos side by side, tagged, with a song added
 */
export type ShowTheme = "move" | "mix";

const DISPLAY = unbounded("normal", { weights: ["800", "900"], subsets: ["latin"] }).fontFamily;

const COPY: Record<ShowTheme, { title: [string, string]; sub: string; bg: string; accent: string }> = {
  move: { title: ["Photos + videos,", "made to move."], sub: "Motion templates · Collages · Carousels", bg: `linear-gradient(150deg, ${C.purple} 0%, ${C.purpleDeep} 50%, ${C.pink} 100%)`, accent: "#FFE14D" },
  mix: { title: ["Photos and videos.", "One collage."], sub: "Clips play right next to your photos", bg: "linear-gradient(160deg, #FFB199 0%, #F2795B 55%, #E0457B 100%)", accent: "#FFF3B0" },
};

type Rect = [number, number, number, number];
type Pic = { kind: PhotoKind; video?: boolean; tag?: boolean };

const Cells: React.FC<{ cells: Rect[]; pics: Pic[]; w: number; h: number; gap: number; r: number; u: number }> = ({ cells, pics, w, h, gap, r, u }) => {
  const iw = w - gap * 2;
  const ih = h - gap * 2;
  return (
    <>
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
            {p.video ? <Clip kind={p.kind} f={40 + i * 23} seed={i} u={u} /> : <Still kind={p.kind} />}
            {p.tag ? (
              <div style={{ position: "absolute", right: 6 * u, bottom: 12 * u, padding: `${3 * u}px ${9 * u}px`, borderRadius: 20 * u, background: p.video ? C.pink : "#fff", color: p.video ? "#fff" : C.ink, fontFamily: DISPLAY, fontWeight: 800, fontSize: 11 * u }}>
                {p.video ? "▶ VIDEO" : "PHOTO"}
              </div>
            ) : null}
          </div>
        );
      })}
    </>
  );
};

/** "move": three tilted cards. Wide (1100 x 700) side by side, or tall (900 x 1150): two cards on top, the collage below. */
const MoveVisual: React.FC<{ s: number; tall?: boolean }> = ({ s, tall }) => {
  const u = s * (tall ? 2.6 : 2.2);
  const card = (left: number, top: number, w: number, h: number, rot: number, bg: string, z: number, label: React.ReactNode, children: React.ReactNode) => (
    <div style={{ position: "absolute", left: left * s, top: top * s, width: w * s, height: h * s, rotate: `${rot}deg`, borderRadius: 26 * s, background: bg, boxShadow: `0 ${30 * s}px ${60 * s}px rgba(20,10,50,0.45)`, zIndex: z }}>
      {children}
      {label}
    </div>
  );
  const P = tall
    ? { tpl: [40, 70, 360, 500, -6], col: [230, 560, 440, 580, 0], car: [500, 70, 360, 500, 6] }
    : { tpl: [50, 110, 300, 420, -8], col: [390, 50, 320, 470, 0], car: [750, 110, 300, 420, 8] };
  const lab = (bg: string, color: string, text: string) => (
    <div style={{ position: "absolute", left: "50%", ...(tall ? { top: -24 * u } : { bottom: -24 * u }), translate: "-50% 0", padding: `${7 * u}px ${16 * u}px`, borderRadius: 30 * u, background: bg, color, fontFamily: DISPLAY, fontWeight: 800, fontSize: 14 * u, whiteSpace: "nowrap", boxShadow: `0 ${4 * u}px ${12 * u}px rgba(0,0,0,0.25)`, zIndex: 3 }}>{text}</div>
  );
  const [tl, tt, tw, th, tr] = P.tpl;
  const [cl, ct, cw, ch, cr] = P.col;
  const [kl, kt, kw, kh, kr] = P.car;
  return (
    <div style={{ position: "relative", width: (tall ? 900 : 1100) * s, height: (tall ? 1150 : 700) * s }}>
      {card(tl, tt, tw, th, tr, "#2E8B57", 1, lab("#FFE14D", C.ink, "Motion templates"), (
        <Cells cells={[[0, 0, 1, 0.58], [0, 0.58, 0.5, 0.42], [0.5, 0.58, 0.5, 0.42]]} pics={[{ kind: "golden-wave", video: true }, { kind: "positano" }, { kind: "alpine-lake", video: true }]} w={tw * s} h={th * s} gap={10 * s} r={14 * s} u={u * 0.55} />
      ))}
      {card(cl, ct, cw, ch, cr, "#fff", 2, lab(C.pink, "#fff", "Collages"), (
        <Cells cells={[[0, 0, 0.58, 0.42], [0.58, 0, 0.42, 0.3], [0.58, 0.3, 0.42, 0.4], [0, 0.42, 0.58, 0.58], [0.58, 0.7, 0.42, 0.3]]} pics={[{ kind: "amalfi" }, { kind: "turquoise", video: true }, { kind: "breakfast" }, { kind: "venice-canal", video: true }, { kind: "balloons" }]} w={cw * s} h={ch * s} gap={10 * s} r={14 * s} u={u * 0.55} />
      ))}
      {card(kl, kt, kw, kh, kr, "#FFF4E6", 1, lab("#fff", C.blue, "Carousels"), (
        <div style={{ position: "absolute", inset: 0, borderRadius: 26 * s, overflow: "hidden" }}>
          {/* two slides of a carousel; the pictures cross the seam in the middle */}
          <div style={{ position: "absolute", left: kw * 0.05 * s, top: kh * 0.16 * s, width: kw * 0.62 * s, height: kh * 0.62 * s, borderRadius: 12 * s, overflow: "hidden" }}><Still kind="santorini-sunset" /></div>
          <div style={{ position: "absolute", left: kw * 0.7 * s, top: kh * 0.16 * s, width: kw * 0.5 * s, height: kh * 0.3 * s, borderRadius: 12 * s, overflow: "hidden" }}><Still kind="overwater" /></div>
          <div style={{ position: "absolute", left: kw * 0.7 * s, top: kh * 0.48 * s, width: kw * 0.5 * s, height: kh * 0.3 * s, borderRadius: 12 * s, overflow: "hidden" }}><Still kind="balloons-valley" /></div>
          <div style={{ position: "absolute", left: kw * 0.5 * s - 2 * s, top: kh * 0.08 * s, height: kh * 0.8 * s, borderLeft: `${4 * s}px dashed #fff`, filter: "drop-shadow(0 0 3px rgba(0,0,0,0.5))" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: kh * 0.08 * s, display: "flex", justifyContent: "center", gap: 8 * s }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 10 * s, height: 10 * s, borderRadius: 5 * s, background: i === 0 ? C.blue : "#D5D8E2" }} />)}
          </div>
        </div>
      ))}
    </div>
  );
};

/** "mix": one collage card (4:5) in an 800 x 900 box. */
const MixVisual: React.FC<{ s: number }> = ({ s }) => {
  const u = s * 3.2;
  return (
    <div style={{ position: "relative", width: 800 * s, height: 900 * s }}>
      <div style={{ position: "absolute", left: 80 * s, top: 20 * s, width: 640 * s, height: 800 * s, borderRadius: 36 * s, background: "#fff", rotate: "-2deg", boxShadow: `0 ${40 * s}px ${80 * s}px rgba(90,20,30,0.4)` }}>
        <Cells cells={[[0, 0, 0.55, 0.5], [0.55, 0, 0.45, 0.62], [0, 0.5, 0.55, 0.5], [0.55, 0.62, 0.45, 0.38]]} pics={[{ kind: "santorini-sunset", tag: true }, { kind: "golden-wave", video: true, tag: true }, { kind: "venice-canal", video: true, tag: true }, { kind: "pizza", tag: true }]} w={640 * s} h={800 * s} gap={14 * s} r={22 * s} u={u} />
      </div>
      <div style={{ position: "absolute", right: 0, bottom: 20 * s, padding: `${14 * s}px ${28 * s}px`, borderRadius: 40 * s, background: C.ink, color: "#fff", fontFamily, fontWeight: 800, fontSize: 34 * s, rotate: "4deg", boxShadow: `0 ${10 * s}px ${30 * s}px rgba(0,0,0,0.3)` }}>♪ Add your song</div>
    </div>
  );
};

const Brand: React.FC<{ s: number; color?: string }> = ({ s, color = "#fff" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: s * 0.4, fontFamily: DISPLAY, fontWeight: 900, fontSize: s, color, whiteSpace: "nowrap" }}>
    <AppIcon size={s * 1.6} />
    {APP_NAME}
  </div>
);

const Cta: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "inline-block", padding: `${s * 0.42}px ${s * 0.95}px`, borderRadius: 999, background: "#fff", color: C.ink, fontFamily, fontWeight: 800, fontSize: s, whiteSpace: "nowrap", boxShadow: `0 ${s * 0.3}px ${s * 0.8}px rgba(0,0,0,0.25)` }}>Download free</div>
);

const Title: React.FC<{ t: (typeof COPY)[ShowTheme]; size: number; align: "left" | "center"; sub: boolean }> = ({ t, size, align, sub }) => (
  <div style={{ textAlign: align, color: "#fff" }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: -size * 0.02 }}>
      {t.title[0]}
      <br />
      <span style={{ color: t.accent }}>{t.title[1]}</span>
    </div>
    {sub ? <div style={{ fontFamily, fontWeight: 700, fontSize: size * 0.4, marginTop: size * 0.3, opacity: 0.92 }}>{t.sub}</div> : null}
  </div>
);

export const Showcase: React.FC<{ theme: ShowTheme; withText: boolean; w: number; h: number }> = ({ theme, withText, w, h }) => {
  const t = COPY[theme];
  const r = w / h;
  const tallMove = theme === "move" && r < 0.7;
  const Visual: React.FC<{ s: number }> = theme === "move" ? ({ s: k }) => <MoveVisual s={k} tall={tallMove} /> : MixVisual;
  const vw = theme === "move" ? (tallMove ? 900 : 1100) : 800;
  const vh = theme === "move" ? (tallMove ? 1150 : 700) : 900;
  const fit = (bw: number, bh: number) => Math.min(bw / vw, bh / vh);

  // Landscape 1.91:1: text left, picture right (clean: picture centred)
  if (r >= 1.4) {
    const s = withText ? fit(w * 0.52, h * 0.86) : fit(w * 0.86, h * 0.8);
    return (
      <AbsoluteFill style={{ background: t.bg }}>
        <div style={{ position: "absolute", ...(withText ? { right: w * 0.03 } : { left: (w - vw * s) / 2 }), top: (h - vh * s) / 2 + h * (withText ? 0.02 : 0.06) }}>
          <Visual s={s} />
        </div>
        {withText ? (
          <div style={{ position: "absolute", left: w * 0.05, top: 0, bottom: 0, width: w * 0.44, display: "flex", flexDirection: "column", justifyContent: "center", gap: h * 0.06 }}>
            <Brand s={h * 0.05} />
            <Title t={t} size={h * 0.085} align="left" sub />
            <div><Cta s={h * 0.042} /></div>
          </div>
        ) : (
          <div style={{ position: "absolute", left: w * 0.03, top: h * 0.04 }}><Brand s={h * 0.04} /></div>
        )}
      </AbsoluteFill>
    );
  }

  // Square, 4:5 and 9:16: brand + title on top, picture below, CTA at the bottom on 9:16
  const tall = r < 0.7;
  const top = withText ? h * (tall ? 0.29 : r < 0.9 ? 0.34 : 0.33) : h * 0.12;
  const bottom = tall && withText ? h * 0.15 : h * 0.04;
  const s = fit(w * 0.94, h - top - bottom);
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: h * (tall ? 0.06 : 0.045), display: "flex", flexDirection: "column", alignItems: "center", gap: w * 0.035 }}>
        <Brand s={w * 0.045} />
        {withText ? <Title t={t} size={w * (tall ? 0.075 : 0.068)} align="center" sub={r < 0.9} /> : null}
      </div>
      <div style={{ position: "absolute", left: (w - vw * s) / 2, top: top + (h - top - bottom - vh * s) / 2 }}>
        <Visual s={s} />
      </div>
      {withText && tall ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: h * 0.045, display: "flex", justifyContent: "center" }}>
          <Cta s={w * 0.045} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
