// FunnelDrop -- corong penyusutan: deret batang yang makin pendek (mis. 1.000 -> 100 -> 10 -> 1).
// Panjang batang BUKAN skala numerik (angka melompat tajam, jadi dibuat berundak rapi) --
// hanya menggambarkan "makin sedikit yang tersisa". Tahap terakhir (`goal`) menyala sebagai hasil.
// Generik: label/angka/warna lewat params/palette.
//
// params: { title?, stages:[{value, label, at?, share?, goal?}], cta?:{text, at?}, footnote? }
//   value = teks angka tahap (mis. "1.000")      label = penjelas di kiri batang
//   share = panjang batang 0..1 (default turun merata dari 1 ke 0.1)
//   goal  = true -> batang pakai warna `ok` + cincin berdenyut (default: tahap terakhir)
//   at    = frame lokal tahap muncul (default 8 + i*16)
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const SWEEP_PERIOD = 84;
const PING_PERIOD = 60;

export const FunnelDrop = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, stages = [], cta, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";

  const n = stages.length;
  const starts = stages.map((s, i) => s.at ?? 8 + i * 16);
  let latest = -1;
  starts.forEach((s, i) => {
    if (frame >= s && (latest < 0 || s >= starts[latest])) latest = i;
  });
  const rowH = Math.min(height * 0.1, (height * 0.46) / Math.max(1, n));
  const trackW = width * 0.4;
  const labelW = width * 0.3;
  const valueW = width * 0.14;

  return (
    <Stage width={width} height={height} gap={0.035}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: rowH * 0.2, fontFamily: sansFont }}>
        {stages.map((s, i) => {
          const share = s.share ?? (n > 1 ? 1 - (0.9 * i) / (n - 1) : 1);
          const isGoal = s.goal ?? i === n - 1;
          const color = isGoal ? ok : hi;
          const grow = Math.min(1, popAt(frame, starts[i], fps, 16));
          const barW = Math.max(trackW * 0.04, trackW * share);
          const isLatest = i === latest;
          const age = frame - starts[i];
          const sweepP = isLatest && age > 20 ? ((age - 20) % SWEEP_PERIOD) / SWEEP_PERIOD : -1;
          const pingP = isGoal && frame >= starts[i] + 10 ? ((frame - starts[i] - 10) % PING_PERIOD) / PING_PERIOD : -1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", height: rowH, gap: width * 0.015, opacity: fadeAt(frame, starts[i], 8) }}>
              <div
                style={{
                  width: labelW,
                  textAlign: "right",
                  color: text,
                  fontWeight: 700,
                  fontSize: height * 0.032,
                  lineHeight: 1.15,
                  opacity: isLatest ? 1 : 0.78,
                  transform: `translateX(${(1 - grow) * -width * 0.03}px) translateY(${idleY(frame, height, i, 0.003)}px)`,
                }}
              >
                {s.label}
              </div>
              <div style={{ width: trackW, height: rowH * 0.62, display: "flex", alignItems: "center", position: "relative" }}>
                <div style={{ position: "relative", width: barW, height: "100%", overflow: "hidden", background: color, transformOrigin: "left center", transform: `scaleX(${grow}) scaleY(${1 + 0.05 * Math.sin(frame / 14 + i) * (isLatest ? 1 : 0.3)})` }}>
                  {sweepP >= 0 && (
                    <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-35 + 160 * sweepP}%`, width: "35%", background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0) 100%)" }} />
                  )}
                </div>
                {pingP >= 0 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: barW,
                      height: "100%",
                      border: `${Math.max(2, height * 0.004)}px solid ${ok}`,
                      boxSizing: "border-box",
                      opacity: 0.6 * (1 - pingP),
                      transform: `scale(${1 + 0.5 * pingP}, ${1 + 0.9 * pingP})`,
                      transformOrigin: "left center",
                    }}
                  />
                )}
              </div>
              <div
                style={{
                  width: valueW,
                  color,
                  fontWeight: 800,
                  fontSize: height * 0.06,
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                  transform: `translateY(${idleY(frame, height, i + 1, isLatest ? 0.008 : 0.003)}px) scale(${Math.min(1.08, grow) * (isLatest ? idleScale(frame, i, 0.04) : 1)})`,
                  transformOrigin: "left center",
                }}
              >
                {s.value}
              </div>
            </div>
          );
        })}
      </div>
      {cta && (
        <div style={enterStyle(frame, cta.at ?? 8 + n * 16 + 6, fps)}>
          <div style={{ transform: `scale(${idleScale(frame, 0, 0.035)})`, background: hi, color: ink, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.038, padding: `${height * 0.014}px ${width * 0.026}px`, borderRadius: height * 0.012 }}>
            {cta.text}
          </div>
        </div>
      )}
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
