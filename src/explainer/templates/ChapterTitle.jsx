// ChapterTitle -- kartu pembuka bab/segmen: lencana nomor (cincin berdenyut) + kicker +
// judul besar + garis aksen yang tergambar lalu disapu cahaya. Generik: semua teks dan
// warna lewat `params`/`palette`, nol hardcode -- dipakai utk pembatas antar-bab di job
// manapun (bukan khusus job-10).
//
// Gerak: lencana langsung pop di frame 0 (2 detik pertama selalu ada gerak + 1 titik fokus),
// judul masuk (geser+skala+opacity), garis aksen tergambar dari tengah, LALU tak ada yang
// diam: dua cincin denyut bergantian di lencana, kilau menyapu garis, judul melayang halus.
//
// params: { number?, kicker?, title, subtitle?, footnote? }
//   number   = teks pendek di lencana (mis. 2, "B"); kosong -> tanpa lencana
//   kicker   = teks kecil di atas judul (mis. "Roadblock 2")
//   subtitle = satu kalimat penjelas di bawah garis
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, enterStyle } from "../motion.js";
import { Footnote } from "./Text.jsx";

const PING_PERIOD = 72; // frame, ~2,4 dtk per cincin
const SWEEP_PERIOD = 96; // frame, ~3,2 dtk per sapuan

export const ChapterTitle = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { number, kicker, title = "", subtitle, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";

  const hasBadge = number !== undefined && number !== null && number !== "";
  const badge = Math.min(1.1, popAt(frame, 0, fps, 11));
  const badgeSize = height * 0.15;
  const landed = frame - 8;

  // Judul maksimal 2 baris: font menyusut kalau terlalu panjang (perkiraan, bukan ukur DOM).
  const titleSize = Math.min(height * 0.085, (width * 0.84 * 1.85) / (Math.max(1, title.length) * 0.62));
  const bar = interpolate(frame, [12, 34], [0, 1], CLAMP);
  const barEase = 1 - Math.pow(1 - bar, 3);
  const sweepT = frame > 36 ? ((frame - 36) % SWEEP_PERIOD) / SWEEP_PERIOD : -1;
  const barW = width * 0.3;

  return (
    <Stage width={width} height={height} gap={0.032}>
      {hasBadge && (
        <div style={{ position: "relative", width: badgeSize, height: badgeSize, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {landed > 0 &&
            [0, 1].map((r) => {
              const t = ((landed + r * (PING_PERIOD / 2)) % PING_PERIOD) / PING_PERIOD;
              return (
                <div
                  key={r}
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "50%",
                    border: `${Math.max(2, height * 0.004)}px solid ${hi}`,
                    boxSizing: "border-box",
                    opacity: 0.55 * (1 - t) * Math.min(1, landed / 8),
                    transform: `scale(${1 + 0.55 * t})`,
                  }}
                />
              );
            })}
          <div
            style={{
              width: badgeSize,
              height: badgeSize,
              borderRadius: "50%",
              background: hi,
              color: ink,
              fontFamily: sansFont,
              fontWeight: 800,
              fontSize: badgeSize * 0.52,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(${idleY(frame, height, 0, 0.007)}px) scale(${badge * idleScale(frame, 1, 0.03)})`,
            }}
          >
            {number}
          </div>
        </div>
      )}
      {kicker && (
        <div
          style={{
            ...enterStyle(frame, 4, fps, 22),
            color: hi,
            fontFamily: sansFont,
            fontWeight: 800,
            fontSize: height * 0.034,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            textAlign: "center",
          }}
        >
          {kicker}
        </div>
      )}
      <div
        style={{
          ...enterStyle(frame, 8, fps, 40),
          maxWidth: width * 0.84,
          color: text,
          fontFamily: sansFont,
          fontWeight: 800,
          fontSize: titleSize,
          lineHeight: 1.1,
          textAlign: "center",
          textWrap: "balance",
        }}
      >
        <div style={{ transform: `translateY(${idleY(frame, height, 2, 0.004)}px)` }}>{title}</div>
      </div>
      <div style={{ position: "relative", width: barW, height: Math.max(4, height * 0.008), background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: hi, transform: `scaleX(${barEase})`, transformOrigin: "center" }} />
        {sweepT >= 0 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${-30 + 150 * sweepT}%`,
              width: "30%",
              background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)",
            }}
          />
        )}
      </div>
      {subtitle && (
        <div
          style={{
            ...enterStyle(frame, 20, fps, 24),
            maxWidth: width * 0.7,
            color: text,
            fontFamily: sansFont,
            fontWeight: 500,
            fontSize: height * 0.036,
            lineHeight: 1.25,
            textAlign: "center",
          }}
        >
          <div style={{ transform: `translateY(${idleY(frame, height, 4, 0.003)}px)`, opacity: 0.88 }}>{subtitle}</div>
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
