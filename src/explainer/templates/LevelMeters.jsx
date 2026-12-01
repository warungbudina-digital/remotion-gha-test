// LevelMeters -- meter volume beberapa sumber suara; berubah dari kondisi awal ke seimbang.
// params: { title?, meters:[{label, before:0..1, after:0..1, focus?}], changeAt, beforeLabel, afterLabel, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const LevelMeters = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, meters = [], changeAt = 60, beforeLabel, afterLabel, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";
  const m = Math.min(1, popAt(frame, changeAt, fps, 18));
  const done = frame >= changeAt;
  const BARS = 14;
  const H = height * 0.34;

  return (
    <Stage width={width} height={height} gap={0.025}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", gap: width * 0.12 }}>
        {meters.map((s, si) => {
          const base = s.before + (s.after - s.before) * m;
          const level = Math.max(0.05, Math.min(1, base * (1 + 0.14 * Math.sin(frame / 3.5 + si * 2) * Math.sin(frame / 8 + si))));
          return (
            <div key={si} style={enterStyle(frame, 6 + si * 6, fps, 40)}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: height * 0.015 }}>
                <div style={{ display: "flex", flexDirection: "column-reverse", gap: H / BARS * 0.25, height: H, width: width * 0.09 }}>
                  {Array.from({ length: BARS }).map((_, i) => (
                    <div key={i} style={{ height: (H / BARS) * 0.75, flexShrink: 0, background: i / BARS < level ? (s.focus ? ok : done ? "rgba(255,255,255,0.55)" : bad) : "rgba(255,255,255,0.1)" }} />
                  ))}
                </div>
                <div style={{ color: text, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.034 }}>{s.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Title key={done ? "a" : "b"} height={height} color={done ? ok : bad} at={done ? changeAt : 14} size={0.036}>{done ? afterLabel : beforeLabel}</Title>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
