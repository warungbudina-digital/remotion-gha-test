// RecordWipe -- baris-baris catatan (gaya buku besar) yang terhapus satu per satu oleh garis
// sapuan, menyisakan tanda tanya. Untuk "data/catatan dihapus -> ketidakpastian". Isi baris
// sengaja balok abstrak (bukan angka karangan). Generik: teks lewat `params`, warna `palette`.
//
// Gerak: baris masuk bergantian; mulai `wipeAt` sapuan berjalan baris demi baris (jeda
// `wipeStep`); tanda pengganti pop lalu bergoyang; `stamp` dihantam masuk lalu bernapas.
//
// params: { title?, rows:[{label}], mark?="?", wipeAt?, wipeStep?, stamp?:{text, at}, footnote? }
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const BARS = [
  [0.44, 0.24, 0.18],
  [0.3, 0.36, 0.2],
  [0.52, 0.16, 0.2],
  [0.26, 0.3, 0.3],
];
const WIPE_DUR = 16;

export const RecordWipe = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, rows = [], mark = "?", wipeAt = 60, wipeStep = 18, stamp, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const bad = palette.bad || "#F97316";
  const ink = palette.bg || "#0F172A";
  const boxW = width * 0.84;
  const rowH = height * 0.092;
  const stampP = stamp ? popAt(frame, stamp.at, fps, 10) : 0;

  return (
    <Stage width={width} height={height} gap={0.022}>
      <Title height={height} color={text} size={0.04}>{title}</Title>
      <div style={{ width: boxW, borderTop: `3px solid ${text}` }}>
        {rows.map((r, i) => {
          const start = 10 + i * 6;
          const w0 = wipeAt + i * wipeStep;
          const p = interpolate(frame, [w0, w0 + WIPE_DUR], [0, 1], CLAMP);
          const m = Math.min(1.2, popAt(frame, w0 + WIPE_DUR, fps, 9));
          return (
            <div key={i} style={{ ...enterStyle(frame, start, fps, 22) }}>
              <div style={{ position: "relative", height: rowH, borderBottom: "1px solid rgba(255,255,255,0.3)", display: "flex", flexDirection: "column", justifyContent: "center", gap: height * 0.01, transform: `translateY(${idleY(frame, height, i, 0.0025)}px)` }}>
                <div style={{ color: text, fontFamily: sansFont, fontWeight: 700, fontSize: height * 0.027, letterSpacing: "0.08em", textTransform: "uppercase" }}>{r.label}</div>
                <div style={{ position: "relative", display: "flex", gap: boxW * 0.03, height: height * 0.018, clipPath: `inset(0 0 0 ${p * 100}%)` }}>
                  {BARS[i % BARS.length].map((b, j) => (
                    <div key={j} style={{ width: boxW * b, height: "100%", background: text, opacity: 0.45 + 0.15 * Math.sin(frame / 11 + i + j * 2) }} />
                  ))}
                </div>
                {p > 0 && p < 1 && <div style={{ position: "absolute", left: boxW * p - 5, top: 6, bottom: 6, width: 10, background: bad }} />}
                {p >= 1 && (
                  <div style={{ position: "absolute", right: boxW * 0.03, top: 0, bottom: 0, display: "flex", alignItems: "center", color: bad, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.056, transform: `translateY(${idleY(frame, height, i + 3, 0.005)}px) scale(${m * idleScale(frame, i, 0.06)})` }}>
                    {mark}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {stamp && (
        <div style={{ height: height * 0.085, display: "flex", alignItems: "center" }}>
          {frame >= stamp.at && (
            <div style={{ transform: `rotate(-3deg) scale(${(1.6 - 0.6 * stampP) * idleScale(frame, 1, 0.025)})`, opacity: interpolate(frame, [stamp.at, stamp.at + 4], [0, 1], CLAMP), background: bad, color: ink, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.038, padding: `${height * 0.01}px ${width * 0.04}px`, whiteSpace: "nowrap" }}>
              {stamp.text}
            </div>
          )}
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
