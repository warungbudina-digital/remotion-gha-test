// Cryostat -- diagram "lampu gantung" pendingin: piringan bertingkat makin kecil ke bawah, makin
// dingin warnanya, cip kecil menyala di dasar. Generik: teks lewat `params`, warna lewat `palette`
// (`cold` opsional). Muat di landscape maupun portrait.
// params: { title?, stages:[{label, at?}], chip?:{label, at?}, footnote? }   at = frame lokal
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const Cryostat = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, stages = [], chip, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const gold = palette.highlight || "#FACC15";
  const cold = palette.cold || "#38BDF8";
  const portrait = width < height;
  const W = portrait ? width * 0.86 : width * 0.62;
  const H = height * (portrait ? 0.44 : 0.48);
  const n = Math.max(1, stages.length);
  const cx = W * 0.3;
  const step = (H * 0.78) / n;
  const starts = stages.map((s, i) => s.at ?? 8 + i * 14);
  const active = lastReached(frame, starts.map((at) => ({ at })));
  const fs = height * (portrait ? 0.022 : 0.03);
  const chipAt = chip?.at ?? 8 + n * 14;
  const chipOn = frame >= chipAt;

  return (
    <Stage width={width} height={height} gap={0.02}>
      <Title height={height} color={text} size={0.042}>{title}</Title>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <g transform={`translate(0 ${idleY(frame, height, 0, 0.005)})`}>
          {stages.map((s, i) => {
            const at = starts[i];
            const y = step * i + step * 0.3;
            const half = W * 0.26 * (1 - (0.55 * i) / n);
            const p = Math.min(1.05, popAt(frame, at, fps, 13));
            const isA = i === active;
            return (
              <g key={i} opacity={fadeAt(frame, at)}>
                {[-0.6, -0.2, 0.2, 0.6].map((k) => (
                  <line key={k} x1={cx + k * half * p} y1={y} x2={cx + k * half * 0.85 * p} y2={y + step} stroke={gold} strokeWidth={height * 0.004} />
                ))}
                <rect x={cx - half * p} y={y - step * 0.09} width={2 * half * p} height={step * 0.18} rx={step * 0.08} fill={gold} />
                <rect x={cx - half * p} y={y - step * 0.09} width={2 * half * p} height={step * 0.18} rx={step * 0.08} fill={cold} opacity={(i + 1) / (n + 1)} />
                <line x1={cx + half + W * 0.02} y1={y} x2={W * 0.6} y2={y} stroke={isA ? gold : text} strokeOpacity={isA ? 1 : 0.3} strokeWidth={height * 0.0025} strokeDasharray={`${height * 0.008} ${height * 0.006}`} strokeDashoffset={-frame * 0.4} />
                <text x={W * 0.62} y={y + fs * 0.35} fill={isA ? gold : text} fontFamily={sansFont} fontWeight="700" fontSize={fs}>{s.label}</text>
              </g>
            );
          })}
          {chip && chipOn && (
            <g>
              {[0, 1].map((r) => {
                const t = ((frame - chipAt + r * 30) % 60) / 60;
                return <rect key={r} x={cx - W * 0.035 * (1 + t)} y={H * 0.86 - W * 0.02 * t} width={W * 0.07 * (1 + t)} height={W * 0.04 * (1 + t)} rx={6} fill="none" stroke={cold} strokeWidth={height * 0.003} opacity={0.7 * (1 - t)} />;
              })}
              <g transform={`translate(${cx} ${H * 0.86 + W * 0.02}) scale(${popAt(frame, chipAt, fps) * idleScale(frame, 0, 0.04)})`}>
                <rect x={-W * 0.035} y={-W * 0.02} width={W * 0.07} height={W * 0.04} rx={6} fill={cold} />
              </g>
              <line x1={cx + W * 0.06} y1={H * 0.86 + W * 0.02} x2={W * 0.6} y2={H * 0.86 + W * 0.02} stroke={cold} strokeWidth={height * 0.0025} />
              <text x={W * 0.62} y={H * 0.86 + W * 0.02 + fs * 0.35} fill={cold} fontFamily={sansFont} fontWeight="800" fontSize={fs} opacity={fadeAt(frame, chipAt)}>{chip.label}</text>
            </g>
          )}
        </g>
      </svg>
      <div style={enterStyle(frame, 10, fps, 10)}>
        <Footnote height={height} color={text}>{footnote}</Footnote>
      </div>
    </Stage>
  );
};
