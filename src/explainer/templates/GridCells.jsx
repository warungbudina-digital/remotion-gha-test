// GridCells -- grid NxM sel yg terisi/menyala progresif. Generik: dipakai utk
// "Tantangan 30 hari" (grid 30 kotak) job-3, TAPI sengaja bukan khusus kalender
// -- param apa pun yg butuh "N unit, isi M bertahap" (studi-kasus 15 video,
// 52 kartu, dll) bisa reuse template ini tanpa komponen baru.
//
// params: { rows, cols, filled, label?, dotsPerCell?, fillColor?, emptyColor? }
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";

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
  } = params;
  const text = palette.text || "#FFFFFF";
  const fill = fillColor || palette.highlight || "#FACC15";
  const total = rows * cols;
  const labelFade = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  // Sel terisi satu-per-satu sepanjang durasi scene (bukan sekaligus muncul),
  // supaya progresif terlihat -- berhenti di `filled` walau durasi lebih panjang.
  const fillWindow = Math.max(1, durationInFrames - Math.round(fps * 0.5));
  const revealedCount = Math.min(
    filled,
    Math.floor(interpolate(frame, [0, fillWindow], [0, filled], { extrapolateRight: "clamp" }))
  );
  // Frame TRUE (bukan selisih indeks) saat sel ke-i pertama terisi -- dipakai
  // sbg input spring per-sel, supaya pop-nya selalu durasi pendek & konstan
  // (beberapa frame) TERLEPAS dari seberapa jauh sel itu dari ujung reveal
  // sekarang. (Sebelumnya: pakai `revealedCount - i` sbg "frame" spring --
  // itu selisih INDEKS bukan selisih WAKTU, bikin beberapa sel berurutan
  // tampak menyusut bertahap ke arah ujung reveal, bukan cuma 1 sel yg lagi
  // pop. Nyata kelihatan di uji-still pilot job-3.)
  const revealFrameOf = (i) => (filled > 0 ? (i * fillWindow) / filled : 0);

  const cellSize = Math.min((width * 0.7) / cols, (height * 0.55) / rows);
  const gap = cellSize * 0.12;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: height * 0.025,
      }}
    >
      {label && (
        <div style={{ opacity: labelFade, color: text, fontFamily: sansFont, fontWeight: 700, fontSize: height * 0.04 }}>
          {label}
        </div>
      )}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
          gap,
        }}
      >
        {Array.from({ length: total }).map((_, i) => {
          const isFilled = i < revealedCount;
          const localPop = frame - revealFrameOf(i);
          const scale = isFilled
            ? spring({ frame: Math.max(0, localPop), fps, config: { damping: 14 } })
            : 1;
          return (
            <div
              key={i}
              style={{
                width: cellSize,
                height: cellSize,
                borderRadius: cellSize * 0.15,
                background: isFilled ? fill : emptyColor,
                transform: isFilled ? `scale(${Math.min(scale, 1.15)})` : "scale(1)",
                display: dotsPerCell > 0 ? "flex" : undefined,
                flexWrap: dotsPerCell > 0 ? "wrap" : undefined,
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                padding: cellSize * 0.1,
              }}
            >
              {dotsPerCell > 0 &&
                isFilled &&
                Array.from({ length: dotsPerCell }).map((__, d) => (
                  <div
                    key={d}
                    style={{
                      width: cellSize * 0.12,
                      height: cellSize * 0.12,
                      borderRadius: "50%",
                      background: "#0F172A",
                    }}
                  />
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
