// GridCells -- grid NxM sel yg terisi/menyala progresif. Generik: dipakai utk
// "Tantangan 30 hari" (grid 30 kotak) job-3, TAPI sengaja bukan khusus kalender
// -- param apa pun yg butuh "N unit, isi M bertahap" (studi-kasus 15 video,
// 52 kartu, dll) bisa reuse template ini tanpa komponen baru.
//
// REVISI 2026-12 (pacing): selain napas per-sel (lama), SETELAH semua sel terisi
// ada gelombang cahaya yang menyapu sel berurutan (~tiap 3-4 dtk) -- grid yang
// sudah penuh tidak lagi membeku selama narator masih bicara. `wave:false`
// mematikannya.
//
// params: { rows, cols, filled, label?, dotsPerCell?, fillColor?, emptyColor?,
//   -- semua di bawah OPSIONAL (frame = lokal scene) --
//   revealStart?, revealEnd?, revealAt?:[frame per sel],
//   cellText?: string | string[], cellRatio? (tinggi/lebar sel, mis. 1.4 = kartu),
//   special?: {index, text}, stamp?: {text, at}, footnote?, wave? (default true) }
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { idleY, idleScale, popAt, fadeAt } from "../motion.js";
import { Footnote } from "./Text.jsx";

export const GridCells = ({ width, height, durationInFrames, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const {
    rows = 5,
    cols = 6,
    filled = 0,
    label = "",
    dotsPerCell = 0,
    fillColor,
    emptyColor = "rgba(255,255,255,0.08)",
    revealStart = 0,
    revealEnd,
    revealAt,
    cellText,
    cellRatio = 1,
    special,
    stamp,
    footnote,
    wave = true,
  } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const fill = fillColor || palette.highlight || "#FACC15";
  const total = rows * cols;
  const labelFade = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  // Waktu TRUE sel ke-i terisi (dipakai juga sbg input spring per-sel, supaya
  // durasi pop konstan, bukan bergantung selisih indeks).
  const end = revealEnd ?? Math.max(revealStart + 1, durationInFrames - Math.round(fps * 0.5));
  const revealFrameOf = (i) =>
    revealAt?.[i] ?? revealStart + ((i + 1) * (end - revealStart)) / Math.max(1, filled);

  // Gelombang cahaya: mulai sesudah sel terakhir mendarat; melintasi indeks 0..total-1
  // lalu jeda sebentar (total+18 langkah) sebelum mengulang.
  const lastRevealFrame = filled > 0 ? revealFrameOf(filled - 1) : 0;
  const sinceFull = frame - (lastRevealFrame + 14);
  const WAVE_SPEED = 0.32; // sel per frame
  const wavePos = sinceFull > 0 ? (sinceFull * WAVE_SPEED) % (total + 18) : -99;

  const gridH = height * 0.46;
  const cellW = Math.min((width * 0.78) / (cols * 1.12), gridH / (rows * (cellRatio + 0.12)));
  const cellH = cellW * cellRatio;
  const gap = cellW * 0.12;
  const textOf = (i) => (Array.isArray(cellText) ? cellText[i] : cellText) || "";

  return (
    <Stage width={width} height={height}>
      {label && (
        <div style={{ opacity: labelFade, color: text, fontFamily: sansFont, fontWeight: 700, fontSize: height * 0.04, textAlign: "center" }}>
          {label}
        </div>
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cellW}px)`, gap }}>
          {Array.from({ length: total }).map((_, i) => {
            const isFilled = i < filled && frame >= revealFrameOf(i);
            const isSpecial = isFilled && special?.index === i;
            const pop = isFilled
              ? Math.min(spring({ frame: Math.max(0, frame - revealFrameOf(i)), fps, config: { damping: 14 } }), 1.15)
              : 1;
            // Sel kosong tetap terlihat; sel terisi bernapas berurutan (gelombang).
            const breathe = isFilled ? idleScale(frame, i * 0.45, isSpecial ? 0.09 : 0.03) : 1;
            const w = wave && isFilled ? Math.max(0, 1 - Math.abs(wavePos - i) / 2.5) : 0;
            return (
              <div
                key={i}
                style={{
                  width: cellW,
                  height: cellH,
                  borderRadius: cellW * 0.15,
                  background: isSpecial ? palette.ok || "#22C55E" : isFilled ? fill : emptyColor,
                  transform: `scale(${(isFilled ? 0.7 + 0.3 * pop : 1) * breathe * (isSpecial ? 1.1 : 1) * (1 + 0.1 * w)})`,
                  filter: w > 0 ? `brightness(${1 + 0.3 * w})` : undefined,
                  zIndex: isSpecial ? 1 : 0,
                  display: "flex",
                  flexWrap: "wrap",
                  alignContent: "center",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  padding: cellW * 0.06,
                  boxSizing: "border-box",
                  color: ink,
                  fontFamily: sansFont,
                  fontWeight: 800,
                  fontSize: cellW * (cellRatio > 1 ? 0.44 : isSpecial ? 0.27 : 0.24),
                  textAlign: "center",
                  lineHeight: 1.1,
                }}
              >
                {isFilled && (isSpecial ? special.text : textOf(i))}
                {dotsPerCell > 0 &&
                  isFilled &&
                  Array.from({ length: dotsPerCell }).map((__, d) => (
                    <div key={d} style={{ width: cellW * 0.12, height: cellW * 0.12, borderRadius: "50%", background: ink }} />
                  ))}
              </div>
            );
          })}
        </div>
        {stamp && frame >= (stamp.at || 0) && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
            <div
              style={{
                opacity: fadeAt(frame, stamp.at || 0, 4),
                transform: `translateY(${idleY(frame, height)}px) rotate(-6deg) scale(${1.6 - 0.6 * Math.min(1, popAt(frame, stamp.at || 0, fps))})`,
                background: ink,
                border: `${height * 0.007}px solid ${palette.bad || "#F97316"}`,
                color: text,
                fontFamily: sansFont,
                fontWeight: 800,
                fontSize: height * 0.045,
                padding: `${height * 0.018}px ${width * 0.02}px`,
              }}
            >
              {stamp.text}
            </div>
          </div>
        )}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
