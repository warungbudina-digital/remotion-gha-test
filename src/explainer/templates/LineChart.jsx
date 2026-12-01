// LineChart -- garis tergambar bertahap mengikuti `at` tiap titik; bisa ada bintang & anotasi.
// params: { title?, yLabel?, xLabel?, points:[{x:0..1, y:0..1, at}], star?:{x,y,label,at},
//           notes?:[{text, at}], footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const LineChart = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, yLabel, xLabel, points = [], star, notes = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ok = palette.ok || "#22C55E";
  const hi = palette.highlight || "#FACC15";
  const W = width * 0.62;
  const H = height * 0.34;
  const px = (p) => p.x * W;
  const py = (p) => H - p.y * H;
  // Posisi ujung garis: interpolasi antar titik berdasarkan frame.
  let drawn = [];
  let tip = points[0];
  if (points.length) {
    drawn = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const t = interpolate(frame, [a.at, Math.max(a.at + 1, b.at)], [0, 1], CLAMP);
      if (t <= 0) break;
      tip = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      drawn.push(tip);
    }
  }
  const note = lastReached(frame, notes);

  return (
    <Stage width={width} height={height} gap={0.018}>
      <Title height={height} color={text} size={0.042}>{title}</Title>
      <div style={{ color: hi, fontFamily: sansFont, fontWeight: 700, fontSize: height * 0.03, height: height * 0.04 }}>
        {note >= 0 ? notes[note].text : ""}
      </div>
      <div style={{ color: text, opacity: 0.75, fontFamily: sansFont, fontSize: height * 0.024, alignSelf: "center", width: W }}>{yLabel}</div>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <path d={`M0 0V${H}H${W}`} stroke={text} strokeOpacity="0.5" strokeWidth={height * 0.005} fill="none" />
        <polyline points={drawn.map((p) => `${px(p)},${py(p)}`).join(" ")} stroke={ok} strokeWidth={height * 0.009} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {tip && <circle cx={px(tip)} cy={py(tip)} r={height * 0.014 * idleScale(frame * 1.5, 0, 0.28)} fill={hi} />}
        {star && frame >= star.at && (
          <g transform={`translate(${px(star)} ${py(star) + idleY(frame, height, 0, 0.008)}) scale(${Math.min(1.1, popAt(frame, star.at, fps)) * (height * 0.0022)})`}>
            <path d="M0-14L4-4H14L6 3L9 13L0 7L-9 13L-6 3L-14-4H-4Z" fill={hi} />
            <text x="18" y="4" fill={text} fontFamily={sansFont} fontWeight="700" fontSize="12">{star.label}</text>
          </g>
        )}
      </svg>
      <div style={{ color: text, opacity: 0.75, fontFamily: sansFont, fontSize: height * 0.024, width: W, textAlign: "right" }}>{xLabel}</div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
