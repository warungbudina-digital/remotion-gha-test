// RaceLines -- dua garis saling mendekat (satu naik, satu turun) tanpa menyebut kapan berpotongan:
// ujung garis putus-putus berlanjut ke tanda tanya. Ilustratif, tanpa angka. Generik.
// params: { title?, up:{label, at?}, down:{label, at?}, crossAt?, crossLabel?, xLabel?, footnote? }
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleScale, popAt, fadeAt } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const RaceLines = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, up = {}, down = {}, crossAt = 90, crossLabel = "?", xLabel, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";
  const portrait = width < height;
  const W = width * (portrait ? 0.82 : 0.66);
  const H = height * 0.36;
  const fs = height * (portrait ? 0.021 : 0.028);
  const lines = [
    { ...up, at: up.at ?? 10, from: [0, 0.86], to: [0.66, 0.6], color: ok, end: [0.82, 0.5], ly: H * 0.99 - fs },
    { ...down, at: down.at ?? 40, from: [0, 0.08], to: [0.66, 0.4], color: bad, end: [0.82, 0.5], ly: -fs * 0.2 },
  ];
  const cross = Math.min(1.1, popAt(frame, crossAt, fps, 10));

  return (
    <Stage width={width} height={height} gap={0.055}>
      <Title height={height} color={text} size={0.042}>{title}</Title>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <path d={`M0 0V${H}H${W}`} stroke={text} strokeOpacity="0.4" strokeWidth={height * 0.004} fill="none" />
        {lines.map((l, i) => {
          const t = interpolate(frame, [l.at, l.at + 60], [0, 1], CLAMP);
          const x = l.from[0] + (l.to[0] - l.from[0]) * t;
          const y = l.from[1] + (l.to[1] - l.from[1]) * t;
          return (
            <g key={i} opacity={fadeAt(frame, l.at)}>
              <line x1={l.from[0] * W} y1={l.from[1] * H} x2={x * W} y2={y * H} stroke={l.color} strokeWidth={height * 0.01} strokeLinecap="round" />
              <circle cx={x * W} cy={y * H} r={height * 0.013 * idleScale(frame, i * 2, 0.3)} fill={l.color} />
              {frame >= crossAt && (
                <line x1={l.to[0] * W} y1={l.to[1] * H} x2={l.end[0] * W} y2={l.end[1] * H} stroke={l.color} strokeWidth={height * 0.005} strokeDasharray={`${height * 0.012} ${height * 0.01}`} strokeDashoffset={-frame * 0.5} />
              )}
              <text x={W * 0.03} y={l.ly} fill={l.color} fontFamily={sansFont} fontWeight="800" fontSize={fs}>{l.label}</text>
            </g>
          );
        })}
        {frame >= crossAt && (
          <g transform={`translate(${W * 0.86} ${H * 0.5}) scale(${cross * idleScale(frame, 0, 0.06)})`}>
            <circle r={height * 0.042} fill={hi} />
            <text textAnchor="middle" y={height * 0.018} fill={palette.bg || "#0F172A"} fontFamily={sansFont} fontWeight="800" fontSize={height * 0.05}>?</text>
          </g>
        )}
        <text x={W} y={H + fs * 1.5} textAnchor="end" fill={text} opacity="0.75" fontFamily={sansFont} fontSize={fs}>{xLabel}</text>
      </svg>
      <div style={{ color: hi, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.032, textAlign: "center", opacity: fadeAt(frame, crossAt, 10), marginTop: 0 }}>{crossLabel}</div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
