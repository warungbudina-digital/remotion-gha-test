// WaveInterference -- deret "kemungkinan jawaban": batang gelombang yang awalnya sama tinggi; mulai
// `interfereAt` jawaban salah saling meniadakan (mengecil) dan jawaban benar menguat. Ilustratif.
// params: { title?, count?=9, target?=5, interfereAt?, targetLabel?, notes?:[{text, at}], footnote? }
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, popAt, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const WaveInterference = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, count = 9, target = 5, interfereAt = 90, targetLabel, notes = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const cold = palette.cold || "#38BDF8";
  const W = width * 0.84;
  const H = height * 0.36;
  const p = interpolate(frame, [interfereAt, interfereAt + 90], [0, 1], CLAMP);
  const note = lastReached(frame, notes);
  const colW = W / count;

  return (
    <Stage width={width} height={height} gap={0.024}>
      <Title height={height} color={text} size={0.042}>{title}</Title>
      <div style={{ color: hi, fontFamily: sansFont, fontWeight: 700, fontSize: height * 0.03, minHeight: height * 0.04, textAlign: "center" }}>
        {note >= 0 ? notes[note].text : ""}
      </div>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke={text} strokeOpacity="0.25" strokeWidth={2} />
        {Array.from({ length: count }).map((_, i) => {
          const isT = i === target;
          const appear = Math.min(1, popAt(frame, 6 + i * 3, fps));
          const amp = H * 0.22 * (isT ? 1 + 1.1 * p : 1 - 0.86 * p) * appear;
          const color = isT && p > 0.3 ? hi : cold;
          const x0 = i * colW + colW * 0.12;
          const w = colW * 0.76;
          const pts = Array.from({ length: 33 }, (__, k) => {
            const u = k / 32;
            const env = Math.sin(Math.PI * u);
            const y = H / 2 - amp * env * Math.sin(u * Math.PI * 4 - frame / 6 + i * (1 - p));
            return `${x0 + u * w},${y}`;
          }).join(" ");
          return (
            <g key={i}>
              <rect x={x0} y={H / 2 - amp} width={w} height={2 * amp} rx={w * 0.2} fill={color} opacity={isT ? 0.12 + 0.14 * p : 0.08} />
              <polyline points={pts} fill="none" stroke={color} strokeWidth={height * 0.005} strokeLinecap="round" />
            </g>
          );
        })}
        {targetLabel && p > 0.6 && (
          <text x={(target + 0.5) * colW} y={H + height * 0.035} fill={hi} textAnchor="middle" fontFamily={sansFont} fontWeight="800" fontSize={height * 0.03} opacity={(p - 0.6) / 0.4}>{targetLabel}</text>
        )}
      </svg>
      <div style={{ height: height * 0.03 }} />
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
