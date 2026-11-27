import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, heading, eyebrow } from "./theme";
import { useLayout, rise, ease } from "./layout";
import { PebbleMark } from "./Brand";
import { LEAD, type Scene, type Voiced } from "./types";

/* One component per scene type. Each fills the content region for its
   shape (portrait or landscape) and animates in on its own timeline. */

const Region: React.FC<{ children: React.ReactNode; center?: boolean }> = ({ children, center }) => {
  const L = useLayout();
  return (
    <div
      style={{
        position: "absolute",
        left: L.padX,
        right: L.padX,
        top: L.content.top,
        height: L.content.bottom - L.content.top,
        display: "flex",
        flexDirection: "column",
        justifyContent: center ? "center" : "flex-start",
        gap: L.portrait ? 36 : 28,
      }}
    >
      {children}
    </div>
  );
};

const Title: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  return (
    <Region center>
      {s.eyebrow && <div style={{ ...eyebrow(L.size.small), ...rise(f, fps, 2) }}>{s.eyebrow}</div>}
      {s.kicker && <div style={{ fontFamily: FONT, fontSize: L.size.small * 1.3, fontWeight: 600, color: C.muted, ...rise(f, fps, 6) }}>{s.kicker}</div>}
      <h1 style={{ ...heading(L.size.hero), margin: 0, color: C.cream, maxWidth: L.portrait ? "100%" : "80%", ...rise(f, fps, 10) }}>{s.title}</h1>
    </Region>
  );
};

const Points: React.FC<{ s: Scene; v: Voiced }> = ({ s, v }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const pts = s.points ?? [];
  // Reveal points across the narration, the first one straight away.
  const at = (i: number) => Math.round((LEAD + (i / Math.max(pts.length, 1)) * v.duration * 0.8) * fps);
  return (
    <Region center>
      {s.heading && <h2 style={{ ...heading(L.size.h2), margin: 0, color: C.cream, ...rise(f, fps, 2) }}>{s.heading}</h2>}
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: L.portrait ? 30 : 22 }}>
        {pts.map((p, i) => (
          <li key={i} style={{ display: "flex", gap: 26, alignItems: "baseline", fontFamily: FONT, fontSize: L.size.body, fontWeight: 520, lineHeight: 1.25, color: C.cream, ...rise(f, fps, at(i)) }}>
            <span style={{ flex: "none", width: L.size.body * 0.36, height: L.size.body * 0.36, borderRadius: 999, background: C.accent, transform: "translateY(-0.12em)" }} />
            <span style={{ textWrap: "balance" }}>{p}</span>
          </li>
        ))}
      </ul>
    </Region>
  );
};

const Steps: React.FC<{ s: Scene; v: Voiced }> = ({ s, v }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const steps = s.steps ?? [];
  const at = (i: number) => Math.round((LEAD + (i / Math.max(steps.length, 1)) * v.duration * 0.8) * fps);
  const dot = L.size.body * 1.25;
  return (
    <Region center>
      {s.heading && <h2 style={{ ...heading(L.size.h2), margin: 0, color: C.cream, ...rise(f, fps, 2) }}>{s.heading}</h2>}
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: L.portrait ? 30 : 20 }}>
        {steps.map((p, i) => (
          <li key={i} style={{ display: "flex", gap: 28, alignItems: "center", fontFamily: FONT, fontSize: L.size.body, fontWeight: 520, lineHeight: 1.22, color: C.cream, ...rise(f, fps, at(i)) }}>
            <span style={{ flex: "none", width: dot, height: dot, borderRadius: 999, background: C.accent, color: C.ink, display: "grid", placeItems: "center", fontWeight: 720, fontSize: L.size.body * 0.62 }}>{i + 1}</span>
            <span style={{ textWrap: "balance" }}>{p}</span>
          </li>
        ))}
      </ol>
    </Region>
  );
};

const MONO = '"SF Mono", Menlo, Consolas, monospace';

/* A code panel: lines appear one at a time across the narration, and
   highlighted lines get an accent bar, so the voice can walk through it. */
const Code: React.FC<{ s: Scene; v: Voiced }> = ({ s, v }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const lines = (s.code ?? "").replace(/\n$/, "").split("\n");
  const hl = new Set(s.highlight ?? []);
  const at = (i: number) => Math.round((LEAD + (i / Math.max(lines.length, 1)) * v.duration * 0.6) * fps);
  // Shrink the type so every line fits the region: heading, window chrome,
  // padding and caption come off the available height first.
  const avail = (L.content.bottom - L.content.top)
    - (s.heading ? L.size.h2 * 0.8 * 1.1 + (L.portrait ? 36 : 28) : 0)
    - (s.caption ? (L.portrait ? 90 : 60) : 0)
    - 110;
  const size = Math.max(16, Math.min(L.portrait ? 34 : 30, Math.floor(avail / (lines.length * 1.5))));
  return (
    <Region center>
      {s.heading && <h2 style={{ ...heading(L.size.h2 * 0.8), margin: 0, color: C.cream, ...rise(f, fps, 2) }}>{s.heading}</h2>}
      <div style={{ borderRadius: 24, overflow: "hidden", background: "oklch(0.2 0.035 220)", boxShadow: "0 30px 80px oklch(0 0 0 / 0.35)", ...rise(f, fps, 4) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 26px", background: C.inkRaised }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 99, background: C.muted, opacity: 0.45 }} />)}
          {s.filename && <span style={{ marginLeft: 14, fontFamily: MONO, fontSize: size * 0.75, color: C.muted }}>{s.filename}</span>}
        </div>
        <pre style={{ margin: 0, padding: "26px 0", fontFamily: MONO, fontSize: size, lineHeight: 1.5, color: C.cream, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
          {lines.map((ln, i) => (
            <div key={i} style={{ display: "flex", padding: "0 30px 0 0", background: hl.has(i + 1) ? C.accentSoft : "transparent", boxShadow: hl.has(i + 1) ? `inset 6px 0 0 ${C.accent}` : "none", opacity: rise(f, fps, at(i)).opacity }}>
              <span style={{ flex: "none", width: size * 2.4, textAlign: "right", paddingRight: size * 0.8, color: C.muted, opacity: 0.5 }}>{i + 1}</span>
              <span>{ln || " "}</span>
            </div>
          ))}
        </pre>
      </div>
      {s.caption && <p style={{ margin: 0, fontFamily: FONT, fontSize: L.size.small * 1.15, color: C.muted, textWrap: "balance", ...rise(f, fps, 10) }}>{s.caption}</p>}
    </Region>
  );
};

const Media: React.FC<{ s: Scene; total: number }> = ({ s, total }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const src = staticFile(`site${s.src}`);
  const isVideo = /\.(mp4|webm|mov)$/i.test(s.src ?? "");
  const zoom = ease(f, [0, total], [1, 1.07]);
  // Portrait: a wide screenshot can't fill a tall frame without losing most
  // of it, so use a shorter frame and drift slowly from the left edge.
  const pan = L.portrait ? ease(f, [0, total], [0, 45]) : 0;
  const avail = (L.content.bottom - L.content.top) - (s.caption ? (L.portrait ? 110 : 70) : 0);
  const contain = s.fit === "contain";
  const frameH = L.portrait && !contain ? Math.min(avail, (L.width - L.padX * 2) * 0.82) : avail;
  const style: React.CSSProperties = contain
    ? { width: "100%", height: "100%", objectFit: "contain", transform: `scale(${ease(f, [0, total], [1, 1.03])})` }
    : {
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: `${pan}% 0%`,
        transform: `scale(${zoom})`,
        transformOrigin: `${pan}% 0%`,
      };
  return (
    <Region center={L.portrait}>
      <div style={{ height: frameH, flex: "none", borderRadius: contain ? 0 : 28, overflow: contain ? "visible" : "hidden", background: contain ? "transparent" : C.inkRaised, boxShadow: contain ? "none" : "0 30px 80px oklch(0 0 0 / 0.35)", ...rise(f, fps, 2) }}>
        {isVideo ? <OffthreadVideo src={src} muted style={style} /> : <Img src={src} style={style} />}
      </div>
      {s.caption && <p style={{ margin: 0, fontFamily: FONT, fontSize: L.size.small * 1.15, color: C.muted, textWrap: "balance", ...rise(f, fps, 10) }}>{s.caption}</p>}
    </Region>
  );
};

const Quote: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  return (
    <Region center>
      <div style={{ ...heading(L.size.hero * 1.6), color: C.accent, lineHeight: 0.6, height: L.size.hero * 0.6, ...rise(f, fps, 0) }}>“</div>
      <blockquote style={{ ...heading(L.size.h2), margin: 0, color: C.cream, fontWeight: 560, ...rise(f, fps, 6) }}>{s.quote}</blockquote>
      {s.attribution && <div style={{ fontFamily: FONT, fontSize: L.size.small * 1.2, color: C.muted, ...rise(f, fps, 14) }}>{s.attribution}</div>}
    </Region>
  );
};

const Statement: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  return (
    <Region center>
      <h2 style={{ ...heading(L.size.hero), margin: 0, color: C.cream, ...rise(f, fps, 4) }}>{s.text}</h2>
    </Region>
  );
};

const End: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  return (
    <Region center>
      <div style={rise(f, fps, 0)}><PebbleMark size={L.portrait ? 200 : 150} /></div>
      <h2 style={{ ...heading(L.size.h2), margin: 0, color: C.cream, ...rise(f, fps, 6) }}>{s.cta ?? "Read the full article"}</h2>
      {s.url && <div style={{ fontFamily: FONT, fontSize: L.size.body * 0.9, fontWeight: 600, fontVariationSettings: '"wdth" 110', color: C.accent, ...rise(f, fps, 12) }}>{s.url}</div>}
    </Region>
  );
};

/* A colour ramp: swatches reveal one by one across the narration, each with
   its name and a note (hex, contrast). Rows in portrait, columns in landscape. */
const Swatches: React.FC<{ s: Scene; v: Voiced }> = ({ s, v }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const sw = s.swatches ?? [];
  const at = (i: number) => Math.round((LEAD + (i / Math.max(sw.length, 1)) * v.duration * 0.75) * fps);
  const label = (x: (typeof sw)[number]) => ({ fontFamily: FONT, color: x.dark ? C.cream : C.ink });
  return (
    <Region center>
      {s.heading && <h2 style={{ ...heading(L.size.h2 * 0.85), margin: 0, color: C.cream, ...rise(f, fps, 2) }}>{s.heading}</h2>}
      <div style={{ display: "flex", flexDirection: L.portrait ? "column" : "row", gap: L.portrait ? 12 : 12,
        height: L.portrait ? Math.min(820, sw.length * 110) : undefined, flex: L.portrait ? undefined : 1, maxHeight: L.portrait ? undefined : 460 }}>
        {sw.map((x, i) => {
          const r = rise(f, fps, at(i));
          return (
            <div key={i} style={{ flex: 1, minHeight: L.portrait ? 0 : 300, borderRadius: 18, background: x.color, display: "flex", flexDirection: L.portrait ? "row" : "column",
              justifyContent: "space-between", alignItems: L.portrait ? "center" : "flex-start", padding: L.portrait ? "0 28px" : "20px 16px", opacity: r.opacity,
              transform: L.portrait ? `translateX(${(1 - (r.opacity as number)) * -40}px)` : r.transform }}>
              <span style={{ ...label(x), fontWeight: 700, fontSize: L.size.small * (L.portrait ? 1.35 : 1.15) }}>{x.label}</span>
              {x.note && <span style={{ ...label(x), fontWeight: 560, fontSize: L.size.small * (L.portrait ? 1.15 : 0.95), opacity: 0.9 }}>{x.note}</span>}
            </div>
          );
        })}
      </div>
      {s.caption && <p style={{ margin: 0, fontFamily: FONT, fontSize: L.size.small * 1.15, color: C.muted, ...rise(f, fps, 10) }}>{s.caption}</p>}
    </Region>
  );
};

/* Two panels, left then right: before and after, wrong and right. */
const Compare: React.FC<{ s: Scene; v: Voiced }> = ({ s, v }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const half = Math.round((LEAD + v.duration * 0.45) * fps);
  const panel = (side: NonNullable<Scene["left"]>, delay: number) => (
    <div style={{ flex: 1, borderRadius: 24, padding: L.portrait ? "30px 34px" : "28px 32px", background: side.bad ? C.inkRaised : C.accent, color: side.bad ? C.cream : C.ink, ...rise(f, fps, delay) }}>
      <div style={{ fontFamily: FONT, fontWeight: 720, fontSize: L.size.body * 0.85, fontVariationSettings: '"wdth" 112', marginBottom: 18 }}>{side.label}</div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {side.items.map((it, i) => (
          <li key={i} style={{ fontFamily: FONT, fontSize: L.size.body * 0.72, lineHeight: 1.25, fontWeight: 540, display: "flex", gap: 14 }}>
            <span style={{ fontWeight: 800 }}>{side.bad ? "×" : "✓"}</span><span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <Region center>
      {s.heading && <h2 style={{ ...heading(L.size.h2 * 0.85), margin: 0, color: C.cream, ...rise(f, fps, 2) }}>{s.heading}</h2>}
      <div style={{ display: "flex", flexDirection: L.portrait ? "column" : "row", gap: 24 }}>
        {s.left && panel(s.left, 6)}
        {s.right && panel(s.right, half)}
      </div>
    </Region>
  );
};

/* Lower third: name and role, slides in near the start of a clip. */
const LowerThird: React.FC<{ title: string; subtitle?: string; total: number }> = ({ title, subtitle, total }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const inAt = Math.round(0.4 * fps), outAt = Math.min(total - 8, inAt + Math.round(3.6 * fps));
  const p = ease(f, [inAt, inAt + 12], [0, 1]) * (1 - ease(f, [outAt, outAt + 10], [0, 1]));
  if (p <= 0) return null;
  const bottom = L.height - L.captions.top + (L.portrait ? 40 : 24);
  return (
    <div style={{ position: "absolute", left: L.padX, bottom, display: "flex", alignItems: "stretch", gap: 0, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
      <div style={{ width: 10, background: C.accent, borderRadius: 4 }} />
      <div style={{ background: "oklch(0.2 0.04 220 / 0.88)", padding: L.portrait ? "18px 26px" : "14px 22px", borderRadius: "0 14px 14px 0" }}>
        <div style={{ fontFamily: FONT, fontWeight: 720, fontSize: L.portrait ? 44 : 34, color: C.cream, fontVariationSettings: '"wdth" 112', lineHeight: 1.1 }}>{title}</div>
        {subtitle && <div style={{ fontFamily: FONT, fontWeight: 560, fontSize: L.portrait ? 28 : 22, color: C.accent, marginTop: 6 }}>{subtitle}</div>}
      </div>
    </div>
  );
};

/* A talking-head clip with its own audio. If it has an insert, the speaker
   shrinks to a corner picture-in-picture from `insert.at` while the insert
   (code, steps, media...) takes the frame: an L-cut, the voice carries on. */
const Clip: React.FC<{ s: Scene; v: Voiced; total: number }> = ({ s, v, total }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = s.insert ? Math.round(total * (s.insert.at ?? 0.4)) : total + 1;
  const p = ease(f, [at, at + 12], [0, 1]);
  const regionW = L.width - L.padX * 2;
  const regionH = L.content.bottom - L.content.top;
  // Full size: the clip's 3:4-ish frame, as large as the region allows.
  const fullH = regionH, fullW = Math.min(regionW, fullH * 0.75);
  // Full screen: fills a tall frame; in a wide frame the whole clip sits
  // centred at full height (ElevenLabs avatars are about 3:4) over a blurred copy.
  const CLIP_AR = v.ar ?? 0.746;
  // In a wide frame, a tall clip is pillarboxed over a blurred copy; a wide
  // clip (16:9) simply fills the frame.
  const wideFull = s.full && !L.portrait && CLIP_AR < 1.6;
  const full = s.full
    ? wideFull
      ? { left: (L.width - L.height * CLIP_AR) / 2, top: 0, w: L.height * CLIP_AR, h: L.height }
      : { left: 0, top: 0, w: L.width, h: L.height }
    : { left: L.padX + (regionW - fullW) / 2, top: L.content.top, w: fullW, h: fullH };
  // Corner picture-in-picture.
  const pipW = L.portrait ? 300 : 250, pipH = pipW / 0.75;
  const pip = { left: L.width - L.padX - pipW, top: L.content.bottom - pipH + (L.portrait ? 0 : 40), w: pipW, h: pipH };
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const box = { left: lerp(full.left, pip.left), top: lerp(full.top, pip.top), width: lerp(full.w, pip.w), height: lerp(full.h, pip.h) };
  // Camera moves: slow push-in, plus jump punch-ins at sentence breaks
  // (alternating wide/close), so one angle cuts like two cameras.
  const t = f / fps;
  const cuts: number[] = Array.isArray(s.punch)
    ? s.punch.map((x) => x * total / fps)
    : s.punch === false ? [] : v.words.filter((w, i) => i < v.words.length - 1 && /[.?!]["”’]?$/.test(w.text)).map((w) => w.end + 0.05);
  const punchedIn = cuts.filter((c) => t >= c).length % 2 === 1;
  const push = s.push === false ? 1 : 1 + 0.06 * Math.min(1, f / Math.max(1, total));
  const camScale = push * (punchedIn ? 1.22 : 1);
  // Full cutaway: the face fades out entirely (its audio keeps playing).
  const faceOpacity = s.insert?.pip === false ? 1 - p : 1;
  const insertV: Voiced = { audio: null, duration: Math.max(1, (total - at) / fps), words: [] };
  return (
    <AbsoluteFill>
      {wideFull && p < 1 && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: 1 - p }}>
          <OffthreadVideo src={staticFile(`site${s.src}`)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(48px) brightness(0.55)", transform: "scale(1.15)" }} />
        </div>
      )}
      {s.insert && (
        <Sequence from={at} layout="none">
          <div style={{ position: "absolute", inset: 0, opacity: p }}>
            <SceneView s={s.insert} v={insertV} total={total - at} />
          </div>
        </Sequence>
      )}
      <div style={{ position: "absolute", ...box, borderRadius: s.full ? lerp(wideFull ? 0 : 0, 24) : lerp(28, 24), overflow: "hidden", background: C.inkRaised,
        boxShadow: "0 30px 80px oklch(0 0 0 / 0.4)", outline: p > 0.5 && faceOpacity > 0.5 ? `4px solid ${C.accent}` : "none", ...rise(f, fps, 0), opacity: faceOpacity * (rise(f, fps, 0).opacity as number) }}>
        <OffthreadVideo src={staticFile(`site${s.src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${(s.focusX ?? 0.5) * 100}% 20%`,
          transform: `scale(${camScale})`, transformOrigin: `${(s.focusX ?? 0.5) * 100}% 32%` }} />
        {s.speaker && !(s.full && p < 0.5) && (
          <div style={{ position: "absolute", left: s.full && p < 0.5 ? L.padX : 16, bottom: s.full && p < 0.5 ? L.height - L.captions.top + 24 : 16, padding: "8px 18px", borderRadius: 999, background: C.accent, color: C.ink,
            fontFamily: FONT, fontWeight: 700, fontSize: L.size.small * (p > 0.5 ? 0.8 : 1.1), fontVariationSettings: '"wdth" 110' }}>{s.speaker}</div>
        )}
      </div>
      {s.full && p < 1 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: L.height * 0.45, opacity: 1 - p, background: "linear-gradient(to top, oklch(0.2 0.04 220 / 0.9), transparent)" }} />}
      {s.lower && <LowerThird title={s.lower.title} subtitle={s.lower.subtitle} total={total} />}
    </AbsoluteFill>
  );
};

export const SceneView: React.FC<{ s: Scene; v: Voiced; total: number }> = ({ s, v, total }) => {
  switch (s.type) {
    case "title": return <Title s={s} />;
    case "points": return <Points s={s} v={v} />;
    case "steps": return <Steps s={s} v={v} />;
    case "media": return <Media s={s} total={total} />;
    case "code": return <Code s={s} v={v} />;
    case "quote": return <Quote s={s} />;
    case "statement": return <Statement s={s} />;
    case "end": return <End s={s} />;
    case "clip": return <Clip s={s} v={v} total={total} />;
    case "swatches": return <Swatches s={s} v={v} />;
    case "compare": return <Compare s={s} v={v} />;
    default: return <AbsoluteFill />;
  }
};
