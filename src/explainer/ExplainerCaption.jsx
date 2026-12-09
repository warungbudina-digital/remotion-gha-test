// ExplainerCaption -- pengaman caption panjang khusus ExplainerFromSpec (maks 2 baris,
// font menyusut otomatis, minimal 4% tinggi kanvas). ReproVideo.jsx TIDAK diubah;
// hanya memakai ulang CaptionFrame + sansFont yang sudah diekspor.
import { AbsoluteFill } from "remotion";
import { CaptionFrame, sansFont } from "../ReproVideo.jsx";
import { ZONE } from "./motion.js";

const AVG_CHAR_EM = 0.64; // perkiraan lebar rata-rata Montserrat 800
const LINE_FILL = 0.86; // cadangan karena pemenggalan per kata

export const fitCaptionSize = (text, width, height) => {
  const base = Math.round(height * 0.055);
  const min = Math.ceil(height * 0.04);
  const fit = Math.floor((width * 0.82 * 2 * LINE_FILL) / (Math.max(1, text.length) * AVG_CHAR_EM));
  return Math.max(min, Math.min(base, fit));
};

export const ExplainerCaption = ({ text, durationInFrames, width, height, color, scrim }) => {
  const fontSize = fitCaptionSize(text, width, height);
  return (
    <AbsoluteFill
      style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: height * (1 - ZONE.captionBottom), boxSizing: "border-box" }}
    >
      <CaptionFrame durationInFrames={durationInFrames}>
        <div
          data-caption=""
          style={{
            fontFamily: sansFont,
            fontWeight: 800,
            fontSize,
            lineHeight: 1.2,
            textAlign: "center",
            textWrap: "balance",
            color: color || "#FFFFFF",
            WebkitTextStroke: `${Math.max(2, Math.round(fontSize * 0.06))}px #000000`,
            paintOrder: "stroke fill",
            width: width * 0.82,
            boxSizing: "border-box",
            // `scrim` HANYA nyala kalau scenespec.broll non-kosong (lihat
            // ExplainerVideo.jsx) -- job tanpa b-roll nol berubah (additive).
            // Kotak solid kecil, BUKAN blur: stroke teks saja pernah cukup di
            // atas bg gelap polos, tapi foto/video b-roll di belakangnya jauh
            // lebih ramai (teks UI, chart, dsb) -- kotak ini nambah kontras
            // tanpa biaya render berarti (lihat BrollLayer.jsx soal kenapa
            // blur penuh-frame dihindari).
            ...(scrim
              ? {
                  background: "rgba(0,0,0,0.55)",
                  borderRadius: Math.round(fontSize * 0.3),
                  padding: `${Math.round(fontSize * 0.3)}px 0`,
                }
              : {}),
          }}
        >
          {text}
        </div>
      </CaptionFrame>
    </AbsoluteFill>
  );
};
