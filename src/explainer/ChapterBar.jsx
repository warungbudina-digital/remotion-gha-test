// ChapterBar -- "Penanda bab" dari panduan-animasi-job-3.md: progress bar
// persisten "1 Campaign · 2 Konsisten · 3 Kualitas", bab aktif disorot. BEDA
// dari scene template (templates/) -- ini bukan terikat 1 rentang frame,
// tapi tampil SEPANJANG video, jadi dirender langsung di ExplainerVideo.jsx
// (bukan via Sequence per-scene) dan baca frame GLOBAL.
//
// Data: `scenespec.chapters: [{label, from_frame}]` (OPSIONAL -- kosong =
// komponen ini nol render, lihat SCENESPEC.md). Durasi tiap bab = jarak ke
// from_frame bab berikutnya (bab terakhir = sampai akhir video).
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../ReproVideo.jsx";

export const ChapterBar = ({ width, height, chapters, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!chapters || !chapters.length) return null;
  // Sebelum bab pertama mulai (mis. intro/hook), bar disembunyikan -- jangan menyorot bab 1 lebih awal.
  // Aman untuk spec lama: bab pertama job-3 mulai di frame 0.
  if (frame < chapters[0].from_frame) return null;

  const text = palette.text || "#FFFFFF";
  const highlight = palette.highlight || "#FACC15";
  const activeIdx = chapters.reduce(
    (acc, c, i) => (frame >= c.from_frame ? i : acc),
    0
  );

  return (
    <div
      style={{
        position: "absolute",
        top: height * 0.035,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: width * 0.015,
        fontFamily: sansFont,
      }}
    >
      {chapters.map((c, i) => {
        const active = i === activeIdx;
        // Pop halus persis saat bab ini baru jadi aktif (frame lokal sejak
        // c.from_frame) -- bukan menyala statis, biar transisi bab terasa.
        const pop = active ? spring({ frame: Math.max(0, frame - c.from_frame), fps, config: { damping: 12 } }) : 1;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: width * 0.015,
            }}
          >
            {i > 0 && (
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: height * 0.018 }}>·</span>
            )}
            <span
              style={{
                color: active ? highlight : "rgba(255,255,255,0.45)",
                fontWeight: active ? 800 : 500,
                fontSize: height * 0.02,
                transform: active ? `scale(${Math.min(pop, 1.15)})` : "scale(1)",
                display: "inline-block",
              }}
            >
              {i + 1} {c.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
