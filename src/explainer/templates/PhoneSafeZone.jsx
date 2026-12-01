// PhoneSafeZone -- mockup HP generik: area tertutup UI diarsir, area aman disorot,
// stiker teks pindah dari area tertutup ke area aman.
// params: { zones:{top:{label,at}, bottom:{label,at}, side:{label,at}}, safe:{label,at},
//           sticker?:{text, badAt, moveAt}, footnote? }
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle, lastReached } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

export const PhoneSafeZone = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { zones = {}, safe = {}, sticker, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";
  const hi = palette.highlight || "#FACC15";
  const H = height * 0.56;
  const W = H * 0.56;
  const geo = {
    top: { left: 0, top: 0, width: W, height: H * 0.11 },
    bottom: { left: 0, top: H * 0.76, width: W, height: H * 0.24 },
    side: { left: W * 0.8, top: H * 0.38, width: W * 0.2, height: H * 0.38 },
  };
  const anchor = { top: H * 0.055, side: H * 0.57, bottom: H * 0.88 };
  const safeOn = frame >= (safe.at || 0);
  const move = sticker ? Math.min(1, popAt(frame, sticker.moveAt, fps, 15)) : 0;

  return (
    <Stage width={width} height={height} gap={0.012}>
      <div style={{ ...enterStyle(frame, 0, fps, 50) }}>
        <div style={{ position: "relative", width: W, height: H, transform: `translateY(${idleY(frame, height, 0, 0.004)}px)` }}>
          <div style={{ position: "absolute", inset: 0, border: `${height * 0.006}px solid ${text}`, borderRadius: W * 0.09, background: "rgba(255,255,255,0.05)" }} />
          {Object.keys(geo).map((k) => {
            const z = zones[k];
            if (!z || frame < z.at) return null;
            return (
              <div key={k} style={{ position: "absolute", ...geo[k], opacity: fadeAt(frame, z.at), background: bad, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: "100%", height: "100%", opacity: 0.25, background: `repeating-linear-gradient(45deg, ${ink} 0 8px, transparent 8px 18px)`, backgroundPositionX: frame % 25 }} />
              </div>
            );
          })}
          {Object.keys(geo).map((k, i) => {
            const z = zones[k];
            if (!z || frame < z.at) return null;
            const onLeft = k === "top";
            return (
              <div key={"l" + k} style={{ position: "absolute", top: anchor[k] - height * 0.022, [onLeft ? "right" : "left"]: W + width * 0.025, ...enterStyle(frame, z.at, fps, 16), color: text, fontFamily: sansFont, fontWeight: 700, fontSize: height * 0.03, whiteSpace: "nowrap", borderBottom: `4px solid ${bad}` }}>
                {z.label}
              </div>
            );
          })}
          {safeOn && (
            <div style={{ position: "absolute", left: W * 0.06, top: H * 0.15, width: W * 0.7, height: H * 0.57, border: `${height * 0.006}px dashed ${ok}`, boxSizing: "border-box", opacity: fadeAt(frame, safe.at), transform: `scale(${idleScale(frame, 0, 0.012)})` }}>
              <div style={{ color: ok, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.028, textAlign: "center", marginTop: height * 0.012 }}>{safe.label}</div>
            </div>
          )}
          {sticker && frame >= sticker.badAt && (
            <div style={{ position: "absolute", left: W * 0.14, width: W * 0.54, top: H * (0.83 - 0.39 * move) + idleY(frame, height, 2, 0.004), opacity: fadeAt(frame, sticker.badAt), background: hi, color: ink, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.028, textAlign: "center", padding: `${height * 0.008}px 0` }}>
              {sticker.text}
            </div>
          )}
        </div>
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
