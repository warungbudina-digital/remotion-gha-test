// LockBreak -- gembok besar yang "diserang" lalu terbuka + retak. Untuk klaim "sistem/proteksi X
// bisa dijebol oleh Y". Generik: semua teks lewat `params`, semua warna lewat `palette`.
//
// Gerak: gembok pop masuk lalu melayang; mulai `attackAt` titik-titik dari chip penyerang mengalir
// ke lubang kunci; di `breakAt` ada antisipasi (kait turun sedikit) -> kait terangkat memantul,
// retakan tergambar, badan berguncang sebentar dan berubah warna `bad`.
//
// params: { kicker?, label, attacker?, attackAt?, breakAt?, verdict?, footnote? }   (frame lokal)
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, enterStyle } from "../motion.js";
import { Footnote } from "./Text.jsx";

const DOTS = 7;
const DOT_PERIOD = 34;

export const LockBreak = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { kicker, label = "", attacker, attackAt = 45, breakAt = 90, verdict, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const bad = palette.bad || "#F97316";
  const ink = palette.bg || "#0F172A";

  const broken = frame >= breakAt;
  const color = broken ? bad : hi;
  const anticip = interpolate(frame, [breakAt - 8, breakAt - 1, breakAt], [0, 1, 0], CLAMP);
  const open = popAt(frame, breakAt, fps, 9);
  const crack = interpolate(frame, [breakAt + 2, breakAt + 14], [1, 0], CLAMP);
  const shake = broken ? Math.sin((frame - breakAt) * 1.9) * interpolate(frame, [breakAt, breakAt + 18], [14, 0], CLAMP) : 0;
  const pop = popAt(frame, 0, fps, 11);

  const svgW = Math.min(width * 0.44, height * 0.29);
  const svgH = svgW * 1.2; // viewBox 200 x 240
  const shackleY = anticip * 6 - open * 24;
  const chipH = height * 0.066;

  return (
    <Stage width={width} height={height} gap={0.018}>
      {kicker && (
        <div style={{ ...enterStyle(frame, 0, fps, 14), color: hi, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.028, letterSpacing: "0.14em", textTransform: "uppercase", textAlign: "center" }}>
          {kicker}
        </div>
      )}
      {attacker && (
        <div style={{ height: chipH, display: "flex", alignItems: "center" }}>
          <div style={{ ...enterStyle(frame, attackAt - 14, fps, -24) }}>
            <div style={{ transform: `scale(${idleScale(frame, 2, 0.035)})`, background: text, color: ink, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.034, padding: `${height * 0.009}px ${width * 0.04}px`, borderRadius: height * 0.008 }}>
              {attacker}
            </div>
          </div>
        </div>
      )}
      <div style={{ position: "relative", width: svgW, height: svgH, transform: `translate(${shake}px, ${idleY(frame, height, 1, 0.006)}px) scale(${(0.7 + 0.3 * pop) * idleScale(frame, 0, 0.012)})` }}>
        <svg width={svgW} height={svgH} viewBox="0 0 200 240" style={{ overflow: "visible" }}>
          <g transform={`translate(0 ${shackleY}) rotate(${-open * 9} 150 112)`}>
            <path d="M50 120 V72 a50 50 0 0 1 100 0 V104" fill="none" stroke={text} strokeWidth="20" strokeLinecap="round" />
          </g>
          <rect x="18" y="108" width="164" height="128" rx="16" fill={color} />
          <circle cx="100" cy="158" r="15" fill={ink} />
          <path d="M92 164 h16 l6 36 h-28 z" fill={ink} />
          {broken && (
            <path d="M118 108 L104 132 L124 146 L108 172 L132 196 L120 236" fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={crack} />
          )}
        </svg>
        {frame >= attackAt &&
          Array.from({ length: DOTS }).map((_, i) => {
            const t = ((frame - attackAt + (i * DOT_PERIOD) / DOTS) % DOT_PERIOD) / DOT_PERIOD;
            if (frame - attackAt < t * DOT_PERIOD) return null;
            const sx = svgW * (0.5 + 0.06 * (i % 2 ? 1 : -1));
            const sy = -height * 0.02;
            const spread = Math.sin(Math.PI * t) * svgW * 0.55 * ((i - (DOTS - 1) / 2) / DOTS);
            const size = height * 0.012;
            return (
              <div key={i} style={{ position: "absolute", left: sx + (svgW * 0.5 - sx) * t + spread - size / 2, top: sy + (svgH * 0.66 - sy) * t - size / 2, width: size, height: size, borderRadius: "50%", background: text, opacity: Math.sin(Math.PI * t) }} />
            );
          })}
      </div>
      <div style={{ ...enterStyle(frame, 6, fps, 18), color: text, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.044, textAlign: "center", lineHeight: 1.15 }}>{label}</div>
      {verdict && (
        <div style={{ height: height * 0.05 }}>
          <div style={{ ...enterStyle(frame, breakAt + 6, fps, 20) }}>
            <div style={{ transform: `translateY(${idleY(frame, height, 4, 0.003)}px)`, color: bad, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.036, textAlign: "center" }}>{verdict}</div>
          </div>
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
