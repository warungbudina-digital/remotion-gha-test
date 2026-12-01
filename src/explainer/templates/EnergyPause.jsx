// EnergyPause -- baterai semangat menipis + tombol jeda (momen hampir menyerah).
// params: { title?, from=0.9, to=0.12, drainEnd?, badge?, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const EnergyPause = ({ width, height, durationInFrames, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, from = 0.9, to = 0.12, drainEnd, badge, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";
  const level = interpolate(frame, [10, drainEnd ?? durationInFrames * 0.7], [from, to], CLAMP);
  const bw = width * 0.22;
  const bh = height * 0.17;
  const low = level < 0.35;

  return (
    <Stage width={width} height={height} gap={0.045}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", alignItems: "center", gap: width * 0.09 }}>
        <div style={{ ...enterStyle(frame, 4, fps) }}>
          <div style={{ display: "flex", alignItems: "center", transform: `translateY(${idleY(frame, height, 0, 0.008)}px)` }}>
            <div style={{ width: bw, height: bh, border: `${height * 0.01}px solid ${text}`, borderRadius: height * 0.02, padding: height * 0.012, boxSizing: "border-box" }}>
              <div style={{ width: `${level * 100}%`, height: "100%", background: low ? bad : ok, opacity: low ? 0.8 + 0.2 * Math.sin(frame / 8) : 1 }} />
            </div>
            <div style={{ width: height * 0.025, height: bh * 0.4, background: text }} />
          </div>
        </div>
        <div style={enterStyle(frame, 12, fps)}>
          <div style={{ width: height * 0.2, height: height * 0.2, borderRadius: "50%", border: `${height * 0.012}px solid ${bad}`, display: "flex", alignItems: "center", justifyContent: "center", gap: height * 0.025, transform: `scale(${idleScale(frame, 1, 0.05)})` }}>
            <div style={{ width: height * 0.028, height: height * 0.09, background: bad }} />
            <div style={{ width: height * 0.028, height: height * 0.09, background: bad }} />
          </div>
        </div>
      </div>
      <Title height={height} color={bad} at={20} size={0.04}>{badge}</Title>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
