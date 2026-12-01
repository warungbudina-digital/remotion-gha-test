// StepLadder -- anak tangga naik (tingkatan nilai/kesulitan), satu anak tangga bisa disorot.
// params: { title?, steps:[{value, label?, at?}], highlight?:{index, text, at?}, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const StepLadder = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, steps = [], highlight, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";
  const maxH = height * 0.34;
  const w = Math.min(width * 0.17, (width * 0.76) / Math.max(1, steps.length));
  const active = lastReached(frame, steps.map((s, i) => ({ at: s.at ?? 8 + i * 8 })));

  return (
    <Stage width={width} height={height} gap={0.025}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", alignItems: "flex-end", gap: width * 0.012, height: height * 0.44, fontFamily: sansFont }}>
        {steps.map((s, i) => {
          const at = s.at ?? 8 + i * 8;
          const marked = highlight && highlight.index === i && frame >= (highlight.at || 0);
          const focus = highlight && frame >= (highlight.at || 0) ? marked : active === i;
          const h = maxH * (0.3 + (0.7 * (i + 1)) / steps.length);
          const p = Math.min(1.05, popAt(frame, at, fps));
          return (
            <div key={i} style={{ width: w, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: height * 0.012, opacity: fadeAt(frame, at) }}>
              {marked && (
                <div style={{ background: ok, color: ink, fontWeight: 800, fontSize: height * 0.028, padding: `${height * 0.006}px ${width * 0.008}px`, transform: `translateY(${idleY(frame, height, 0, 0.01)}px)`, whiteSpace: "nowrap" }}>
                  {highlight.text}
                </div>
              )}
              <div style={{ color: focus ? hi : text, fontWeight: 800, fontSize: height * 0.034, transform: `translateY(${idleY(frame, height, i, focus ? 0.008 : 0.002)}px) scale(${focus ? idleScale(frame, 0, 0.05) : 1})`, whiteSpace: "nowrap" }}>
                {s.value}
              </div>
              <div style={{ width: "100%", height: h * p, background: marked ? ok : focus ? hi : "rgba(255,255,255,0.16)", display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
                <span style={{ marginTop: height * 0.012, color: marked || focus ? ink : text, fontWeight: 700, fontSize: height * 0.026, textAlign: "center" }}>{s.label}</span>
              </div>
            </div>
          );
        })}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
