// IconSpotlight -- deret ikon kategori; sorotan berpindah, atau terkunci ke pilihan.
// Ikon SVG garis (bukan emoji). icon: film|music|mic|gamepad|tag|person|sparkle
// params: { title?, items:[{icon, label, at?}], selections?:[{index, at}], callout?:{term, text, at?}, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const PATHS = {
  film: "M3 5h18v14H3z M7 5v14 M17 5v14 M3 9h4 M3 15h4 M17 9h4 M17 15h4",
  music: "M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0 M20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0",
  mic: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0 M12 18v4 M8 22h8",
  gamepad: "M7 8h10a5 5 0 0 1 4 8c-1 2-3 2-4 0l-1-1H8l-1 1c-1 2-3 2-4 0a5 5 0 0 1 4-8z M7 11v3 M5.5 12.5h3 M16 11.5h.1 M18 13h.1",
  tag: "M3 3h8l10 10-8 8L3 11z M7.5 7.5h.1",
  person: "M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M4 21a8 8 0 0 1 16 0",
  sparkle: "M11 3l2.2 6.8L20 12l-6.8 2.2L11 21l-2.2-6.8L2 12l6.8-2.2z M19 3v4 M17 5h4",
};

export const IconSpotlight = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, items = [], selections = [], callout, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";
  const sel = lastReached(frame, selections);
  const size = Math.min(height * 0.15, (width * 0.7) / Math.max(1, items.length));
  const shown = items.map((it, i) => ({ at: it.at ?? 6 + i * 5 }));
  const sweep = Math.max(0, lastReached(frame, shown));
  const allIn = shown.every((s) => frame >= s.at + 30);
  const focus = sel >= 0 ? selections[sel].index : allIn ? Math.floor(frame / 30) % Math.max(1, items.length) : sweep;

  return (
    <Stage width={width} height={height} gap={0.045}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", gap: width * 0.022 }}>
        {items.map((it, i) => {
          const on = focus === i;
          return (
            <div key={i} style={{ ...enterStyle(frame, shown[i].at, fps, 50), width: size }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: height * 0.018, opacity: sel >= 0 && !on ? 0.35 : 1, transform: `translateY(${idleY(frame, height, i, on ? 0.012 : 0.004)}px) scale(${on ? 1.14 * idleScale(frame, 0, 0.025) : 1})` }}>
                <div style={{ width: size, height: size, borderRadius: "50%", background: on ? hi : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24">
                    <path d={PATHS[it.icon] || PATHS.tag} fill="none" stroke={on ? ink : text} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div style={{ color: on ? hi : text, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.028 }}>{it.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      {callout && (
        <div style={enterStyle(frame, callout.at || 0, fps)}>
          <div style={{ borderLeft: `${width * 0.005}px solid ${hi}`, background: "rgba(255,255,255,0.08)", padding: `${height * 0.016}px ${width * 0.018}px`, fontFamily: sansFont, color: text, fontSize: height * 0.03, transform: `translateY(${idleY(frame, height, 3, 0.004)}px)` }}>
            <b style={{ color: hi }}>{callout.term}</b> {callout.text}
          </div>
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
