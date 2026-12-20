// StepStack -- deret kartu bernomor secara vertikal (peta materi, transisi bab, rangkuman + ajakan).
// params: { title?, cards:[{label, state?:"idle"|"active"|"done", at?}], cta?:{text, at?}, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const StepStack = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, cards = [], cta, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";
  // Tinggi kartu memperhitungkan jarak antar-kartu supaya deret tetap di dalam margin aman 6%.
  const h = Math.min(height * 0.22, (height * 0.88 - height * 0.035 * Math.max(0, cards.length - 1)) / Math.max(1, cards.length));

  return (
    <Stage width={width} height={height} gap={0.04}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: height * 0.035, alignItems: "center" }}>
        {cards.map((c, i) => {
          const at = c.at ?? 6 + i * 5;
          const active = c.state === "active";
          const done = c.state === "done";
          const color = done ? ok : active ? hi : "rgba(255,255,255,0.35)";
          return (
            <div key={i} style={enterStyle(frame, at, fps, 60)}>
              <div
                style={{
                  width: width * (active ? 0.37 : 0.32),
                  height: h,
                  transform: `translateY(${idleY(frame, height, i, active ? 0.012 : 0.004)}px)`,
                  borderTop: `${height * 0.014}px solid ${color}`,
                  background: active ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)",
                  boxShadow: active ? `0 0 ${height * (0.03 + 0.015 * Math.sin(frame / 10))}px ${hi}` : "none",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: height * 0.02,
                  fontFamily: sansFont,
                }}
              >
                <div style={{ width: height * 0.1, height: height * 0.1, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${idleScale(frame, i, 0.04)})` }}>
                  {done ? (
                    <svg width={height * 0.065} height={height * 0.065} viewBox="0 0 24 24">
                      <path d="M5 12.5l5 5 9-10" stroke={ink} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span style={{ color: ink, fontWeight: 800, fontSize: height * 0.05 }}>{i + 1}</span>
                  )}
                </div>
                <div style={{ color: text, fontWeight: 800, fontSize: height * 0.036, textAlign: "center", padding: `0 ${width * 0.008}px` }}>{c.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      {cta && (
        <div style={enterStyle(frame, cta.at || 0, fps)}>
          <div style={{ transform: `scale(${idleScale(frame, 0, 0.035)})`, background: hi, color: ink, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.04, padding: `${height * 0.016}px ${width * 0.03}px`, borderRadius: height * 0.012 }}>
            {cta.text}
          </div>
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
