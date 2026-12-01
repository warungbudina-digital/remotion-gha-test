// FormulaSteps -- rumus/alur sebagai blok berurutan, satu baris tampil per waktu.
// params: { title?, rows:[{at?, parts:[{value, caption?, op?, at?, result?}]}], footnote? }
// `op` = simbol SEBELUM blok (mis. "÷", "×", "=", "→"). Semua `at` = frame lokal.
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const FormulaSteps = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, rows = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";
  const idx = Math.max(0, lastReached(frame, rows));
  const row = rows[idx] || { parts: [] };
  const parts = row.parts || [];
  const chars = parts.reduce((n, p) => n + Math.max(String(p.value).length, 4) + (p.op ? 3 : 0), 0);
  const size = Math.min(height * 0.065, (width * 0.7) / (chars * 0.68));

  return (
    <Stage width={width} height={height} gap={0.06}>
      <Title height={height} color={text}>{title}</Title>
      <div key={idx} style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: width * 0.012, fontFamily: sansFont }}>
        {parts.map((p, i) => {
          const at = p.at ?? (row.at || 0) + 6 + i * 6;
          return (
            <div key={i} style={{ ...enterStyle(frame, at, fps, 40), display: "flex", alignItems: "flex-start", gap: width * 0.012 }}>
              {p.op && <div style={{ color: text, fontWeight: 800, fontSize: size, paddingTop: size * 0.35 }}>{p.op}</div>}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: height * 0.012, transform: `translateY(${idleY(frame, height, i, p.result ? 0.011 : 0.004)}px) scale(${p.result ? idleScale(frame, 0, 0.035) : 1})` }}>
                <div style={{ background: p.result ? hi : "rgba(255,255,255,0.1)", color: p.result ? ink : text, fontWeight: 800, fontSize: size, padding: `${size * 0.35}px ${size * 0.35}px`, borderRadius: size * 0.15, whiteSpace: "nowrap" }}>
                  {p.value}
                </div>
                {p.caption && <div style={{ color: text, fontWeight: 600, fontSize: height * 0.026 }}>{p.caption}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
