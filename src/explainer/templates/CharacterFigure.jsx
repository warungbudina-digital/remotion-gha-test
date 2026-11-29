// CharacterFigure -- "karakter rekaan" sederhana (bukan wajah orang asli, sesuai
// panduan-animasi-job-3.md): mascot blob satu-warna (badan=hoodie/jaket, kepala
// bulat, mata titik), ikut bergerak (bob idle + pop masuk), opsional satu
// aksesori ("clipboard"). Dipakai oleh CompareSplit -- bukan template berdiri
// sendiri, jadi TAK didaftarkan di registry TEMPLATES (ExplainerVideo.jsx).
//
// Murni SVG+kode (nol AI-generated image), sesuai batasan visual proyek ini.
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export const CharacterFigure = ({ color, height, accessory }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 12 } });
  const bob = Math.sin(frame / 15) * height * 0.006; // napas/idle halus, deterministik dari frame

  const figHeight = height * 0.18;
  const figWidth = figHeight * 0.7;

  return (
    <div
      style={{
        transform: `translateY(${bob}px) scale(${Math.min(entrance, 1.08)})`,
        width: figWidth,
        height: figHeight,
      }}
    >
      <svg width={figWidth} height={figHeight} viewBox="0 0 70 100">
        {/* lengan */}
        <rect x="2" y="48" width="14" height="35" rx="7" fill={color} />
        <rect x="54" y="48" width="14" height="35" rx="7" fill={color} />
        {/* badan (hoodie/jaket) */}
        <rect x="15" y="40" width="40" height="55" rx="18" fill={color} />
        {/* kepala */}
        <circle cx="35" cy="25" r="22" fill={color} />
        {/* mata titik -- sengaja netral, bukan wajah orang asli */}
        <circle cx="27" cy="23" r="3" fill="#0F172A" />
        <circle cx="43" cy="23" r="3" fill="#0F172A" />
        {accessory === "clipboard" && (
          <g>
            <rect x="48" y="54" width="18" height="22" rx="2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="53" y="51" width="8" height="5" rx="1.5" fill="#0F172A" />
            <rect x="51" y="61" width="12" height="2" fill="#0F172A" />
            <rect x="51" y="66" width="12" height="2" fill="#0F172A" />
          </g>
        )}
      </svg>
    </div>
  );
};
