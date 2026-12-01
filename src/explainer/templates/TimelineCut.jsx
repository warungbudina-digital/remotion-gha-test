// TimelineCut -- dua timeline rekaman: potongan mulai di tengah kalimat vs dari awal konteks.
// params: { title?, rows:[{label, ok, start:0..1, end:0..1, at?}], contextStart:0..1, contextLabel?, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const TimelineCut = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, rows = [], contextStart = 0.2, contextLabel, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";
  const hi = palette.highlight || "#FACC15";
  const W = width * 0.7;
  const H = height * 0.1;
  const N = 56;

  return (
    <Stage width={width} height={height} gap={0.035}>
      <Title height={height} color={text}>{title}</Title>
      {rows.map((r, ri) => {
        const at = r.at ?? 10 + ri * 20;
        const color = r.ok ? ok : bad;
        const grow = Math.min(1, popAt(frame, at + 8, fps, 18));
        const playhead = r.start + (r.end - r.start) * ((Math.max(0, frame - at) % 75) / 75);
        return (
          <div key={ri} style={enterStyle(frame, at, fps, 30)}>
            <div style={{ color, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.032, marginBottom: height * 0.008 }}>{r.label}</div>
            <div style={{ position: "relative", width: W, height: H }}>
              {Array.from({ length: N }).map((_, i) => {
                const x = (i + 0.5) / N;
                const inCut = x >= r.start && x <= r.start + (r.end - r.start) * grow;
                const amp = 0.25 + 0.6 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.7));
                return <div key={i} style={{ position: "absolute", left: (i * W) / N, width: (W / N) * 0.6, top: (H * (1 - amp)) / 2, height: H * amp, background: inCut ? color : "rgba(255,255,255,0.18)" }} />;
              })}
              <div style={{ position: "absolute", left: contextStart * W, top: 0, height: H, width: 4, background: hi }} />
              <div style={{ position: "absolute", left: playhead * W, top: 0, height: H, width: 6, background: text, opacity: fadeAt(frame, at + 12) }} />
            </div>
          </div>
        );
      })}
      <Footnote height={height} color={hi}>{contextLabel}</Footnote>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
