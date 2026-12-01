// EditCompare -- dua bingkai video tiruan: penuh efek vs bersih.
// Aman fotosensitif: denyut cahaya lambat (periode ~2,5 dtk) & redup, NOL strobo.
// params: { title?, left:{label}, right:{label}, note?:{text, at}, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const Frame = ({ busy, label, frame, width, height, text, color, hi }) => {
  const W = width * 0.3;
  const H = height * 0.32;
  const pulse = busy ? 0.1 + 0.1 * Math.sin((frame / 75) * Math.PI * 2) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: height * 0.018 }}>
      <div style={{ position: "relative", width: W, height: H, overflow: "hidden", border: `${height * 0.007}px solid ${color}`, background: "rgba(255,255,255,0.06)" }}>
        <div style={{ position: "absolute", left: W * 0.5 - H * 0.14, top: H * 0.2 + idleY(frame, height, busy ? 0 : 1, 0.008), width: H * 0.28, height: H * 0.28, borderRadius: "50%", background: "rgba(255,255,255,0.7)" }} />
        <div style={{ position: "absolute", left: W * 0.5 - H * 0.3, top: H * 0.54 + idleY(frame, height, busy ? 0 : 1, 0.008), width: H * 0.6, height: H * 0.5, borderRadius: `${H * 0.25}px ${H * 0.25}px 0 0`, background: "rgba(255,255,255,0.5)" }} />
        {busy &&
          Array.from({ length: 16 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: ((i * 97) % 100) / 100 * W * 0.9 + Math.sin(frame / 11 + i) * W * 0.04, top: ((i * 53) % 100) / 100 * H * 0.85 + Math.cos(frame / 9 + i * 2) * H * 0.06, width: H * 0.09, height: H * 0.09, borderRadius: i % 2 ? "50%" : 0, background: i % 3 ? hi : color, transform: `rotate(${frame * 2 + i * 30}deg)` }} />
          ))}
        {busy && <div style={{ position: "absolute", inset: 0, background: text, opacity: pulse }} />}
      </div>
      <div style={{ color, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.036 }}>{label}</div>
    </div>
  );
};

export const EditCompare = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, left = {}, right = {}, note, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const shared = { frame, width, height, text, hi };
  return (
    <Stage width={width} height={height} gap={0.03}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", gap: width * 0.1 }}>
        <div style={enterStyle(frame, 6, fps, 40)}><Frame busy label={left.label} color={palette.bad || "#F97316"} {...shared} /></div>
        <div style={enterStyle(frame, 14, fps, 40)}><Frame label={right.label} color={palette.ok || "#22C55E"} {...shared} /></div>
      </div>
      {note && <Title height={height} color={hi} at={note.at} size={0.032}>{note.text}</Title>}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
