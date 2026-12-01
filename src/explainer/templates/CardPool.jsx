// CardPool -- banyak kartu pilihan melayang (kategori data-viz), lalu disaring.
// params: { title?, count=50, cols=10, picks?:[index], pickAt?, countLabel?, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const CardPool = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, count = 50, cols = 10, picks = [], pickAt = 0, countLabel, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const rows = Math.ceil(count / cols);
  const cardH = Math.min(height * 0.075, (height * 0.4) / (rows * 1.25));
  const cardW = cardH * 1.55;
  const filtering = picks.length > 0 && frame >= pickAt;

  return (
    <Stage width={width} height={height} gap={0.03}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cardW}px)`, gap: cardH * 0.25 }}>
        {Array.from({ length: count }).map((_, i) => {
          const at = 4 + i * 0.7;
          const picked = filtering && picks.includes(i);
          const p = popAt(frame, at, fps);
          const lift = picked ? Math.min(1, popAt(frame, pickAt + picks.indexOf(i) * 5, fps)) : 0;
          return (
            <div
              key={i}
              style={{
                width: cardW,
                height: cardH,
                borderRadius: cardH * 0.1,
                opacity: fadeAt(frame, at) * (filtering && !picked ? 0.25 : 1),
                background: picked ? hi : "rgba(255,255,255,0.18)",
                transform: `translateY(${idleY(frame, height, i, 0.006)}px) rotate(${Math.sin(frame / 22 + i) * 3}deg) scale(${p * (1 + lift * 0.18)})`,
              }}
            >
              <div style={{ margin: cardH * 0.18, height: cardH * 0.16, width: "55%", background: palette.bg || "#0F172A", opacity: 0.55 }} />
              <div style={{ margin: `0 ${cardH * 0.18}px`, height: cardH * 0.1, width: "70%", background: palette.bg || "#0F172A", opacity: 0.3 }} />
            </div>
          );
        })}
      </div>
      <Title height={height} color={hi} size={0.042} at={10}>{countLabel}</Title>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
