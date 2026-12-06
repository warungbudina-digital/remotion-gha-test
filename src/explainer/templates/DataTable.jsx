// DataTable -- tabel/spreadsheet: kolom muncul bergantian, lalu baris terisi satu per satu;
// satu baris bisa disorot (mis. "yang menang"), baris lain meredup. Baris yang SEMUA selnya
// kosong ("") tampil sebagai kerangka (garis redup yang disapu cahaya) -- cocok untuk
// "tracker kosong yang siap diisi". Generik: nol teks/angka/warna hardcoded.
//
// params: { title?, columns:[{label, at?}], rows:[{cells:[...], at?, highlight?, hiAt?}], footnote? }
//   columns[].at = frame lokal kolom muncul (default 4 + i*5)
//   rows[].at    = frame lokal baris muncul (default 8 + columns*5 + i*14)
//   highlight    = true -> baris ini disorot mulai `hiAt` (default at + 18); baris lain meredup
//   cells        = array string (panjang sama dgn columns); "" = sel kosong
//   cellAt       = (opsional) array frame lokal per-sel: sel baru terisi (pop) saat frame itu,
//                  sebelumnya tampil sbg placeholder -- cocok utk "spreadsheet yang diisi pelan-pelan"
//                  mengikuti narasi. Tanpa cellAt, semua sel baris muncul bersama barisnya.
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const SHIMMER_PERIOD = 80; // frame

export const DataTable = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, columns = [], rows = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";

  const tableW = width * 0.84;
  const colStarts = columns.map((c, i) => c.at ?? 4 + i * 5);
  const bodyStart = 8 + columns.length * 5;
  const rowStarts = rows.map((r, i) => r.at ?? bodyStart + i * 14);

  // Lebar kolom ~ proporsional panjang teks terpanjang (min 5 karakter).
  const weights = columns.map((c, ci) => Math.max(5, String(c.label || "").length + 2, ...rows.map((r) => String((r.cells || [])[ci] ?? "").length + 2)));
  const wSum = weights.reduce((a, b) => a + b, 0) || 1;
  const colW = weights.map((w) => (w / wSum) * tableW);
  const cellSize = Math.min(height * 0.038, tableW / (wSum * 0.66));
  const headSize = Math.min(height * 0.028, cellSize * 0.78);
  const rowH = Math.min(height * 0.088, (height * 0.46) / Math.max(1, rows.length));

  const hiRow = rows.findIndex((r) => r.highlight);
  const hiAt = hiRow >= 0 ? rows[hiRow].hiAt ?? rowStarts[hiRow] + 18 : Infinity;
  const hiP = frame >= hiAt ? Math.min(1, popAt(frame, hiAt, fps, 14)) : 0;
  const headDone = columns.length ? Math.max(...colStarts) + 6 : 0;
  const rule = interpolate(frame, [2, headDone + 6], [0, 1], CLAMP);

  return (
    <Stage width={width} height={height} gap={0.035}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ width: tableW, fontFamily: sansFont }}>
        <div style={{ display: "flex", height: height * 0.07, alignItems: "center" }}>
          {columns.map((c, ci) => (
            <div
              key={ci}
              style={{
                ...enterStyle(frame, colStarts[ci], fps, 22),
                width: colW[ci],
                flexShrink: 0,
                padding: `0 ${width * 0.01}px`,
                color: hi,
                fontWeight: 800,
                fontSize: headSize,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              <div style={{ transform: `translateY(${idleY(frame, height, ci, 0.0025)}px)` }}>{c.label}</div>
            </div>
          ))}
        </div>
        <div style={{ height: Math.max(3, height * 0.005), background: hi, transform: `scaleX(${rule})`, transformOrigin: "left center", opacity: 0.9 }} />
        {rows.map((r, ri) => {
          const start = rowStarts[ri];
          const cells = r.cells || [];
          const skeleton = cells.every((c) => String(c ?? "") === "");
          const isHi = ri === hiRow;
          const dim = hiRow >= 0 && !isHi ? 1 - 0.45 * hiP : 1;
          const p = Math.min(1.04, popAt(frame, start, fps, 14));
          const shimmerT = ((frame + ri * 17) % SHIMMER_PERIOD) / SHIMMER_PERIOD;
          return (
            <div
              key={ri}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                height: rowH,
                background: isHi ? `rgba(255,255,255,${0.1 * hiP})` : "transparent",
                borderBottom: `${Math.max(1, height * 0.0016)}px solid rgba(255,255,255,0.14)`,
                borderLeft: `${height * 0.007}px solid ${isHi && hiP > 0 ? hi : "transparent"}`,
                opacity: fadeAt(frame, start, 8) * dim,
                transform: `translate(${(1 - p) * -width * 0.03}px, ${idleY(frame, height, ri + 1, isHi ? 0.004 : 0.002)}px) scale(${(0.97 + 0.03 * Math.min(1, p)) * (isHi ? 1 + 0.012 * hiP * Math.sin(frame / 12) + 0.012 * hiP : 1)})`,
                transformOrigin: "left center",
                overflow: "hidden",
              }}
            >
              {columns.map((c, ci) => {
                const v = String(cells[ci] ?? "");
                const cAt = r.cellAt ? r.cellAt[ci] : undefined;
                const cellOn = cAt === undefined || frame >= cAt;
                const cp = cAt === undefined ? 1 : Math.min(1.08, popAt(frame, cAt, fps, 10));
                return (
                  <div
                    key={ci}
                    style={{
                      width: colW[ci],
                      flexShrink: 0,
                      padding: `0 ${width * 0.01}px`,
                      color: isHi && hiP > 0 ? hi : text,
                      fontWeight: 700,
                      fontSize: cellSize,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {v === "" || !cellOn ? (
                      <div style={{ width: "58%", height: Math.max(4, height * 0.008), background: "rgba(255,255,255,0.16)" }} />
                    ) : (
                      <div style={{ display: "inline-block", transformOrigin: "left center", transform: `scale(${cp})` }}>{v}</div>
                    )}
                  </div>
                );
              })}
              {skeleton && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: `${-25 + 150 * shimmerT}%`,
                    width: "22%",
                    background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0) 100%)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
