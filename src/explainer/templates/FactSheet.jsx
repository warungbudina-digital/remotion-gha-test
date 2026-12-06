// FactSheet -- "kartu spesifikasi": daftar baris label -> nilai yang muncul satu per satu
// mengikuti narasi (mis. kartu campaign: CPM, platform, min/max views). Generik: nol teks,
// angka, atau warna hardcoded -- bisa untuk spesifikasi produk, ringkasan data, dsb.
//
// Fokus mengikuti narasi: baris yang BARU muncul disorot (batang aksen kiri, latar tipis,
// nilai berwarna highlight, kilau menyapu tiap ~3 dtk); baris sebelumnya meredup halus.
// Baris `emphasis` (mis. hasil akhir) berwarna `ok` begitu muncul.
//
// params: { title?, rows:[{label, value, at?, emphasis?}], footnote?, focus? }
//   at    = frame lokal (default 8 + i*10)
//   focus = true (default) | false -> matikan sorotan baris terbaru
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, popAt, fadeAt } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const SWEEP_PERIOD = 90; // frame, ~3 dtk

export const FactSheet = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, rows = [], footnote, focus = true } = params;
  const text = palette.text || "#FFFFFF";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";

  const starts = rows.map((r, i) => r.at ?? 8 + i * 10);
  let active = -1;
  starts.forEach((s, i) => {
    if (frame >= s && (active < 0 || s >= starts[active])) active = i;
  });
  const sinceActive = active >= 0 ? frame - starts[active] : 0;
  const dimAmount = focus && active >= 0 ? interpolate(sinceActive, [0, 12], [0, 1], CLAMP) : 0;

  const cardW = width * 0.66;
  const rowH = Math.min(height * 0.082, (height * 0.5) / Math.max(1, rows.length));
  const labelW = cardW * 0.34;
  const valueW = cardW - labelW - width * 0.04;

  return (
    <Stage width={width} height={height} gap={0.03}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ width: cardW, display: "flex", flexDirection: "column", fontFamily: sansFont }}>
        {rows.map((r, i) => {
          const start = starts[i];
          const shown = frame >= start;
          const p = Math.min(1.04, popAt(frame, start, fps, 14));
          const isActive = focus && i === active;
          const age = frame - start;
          const on = isActive ? interpolate(age, [0, 10], [0, 1], CLAMP) : 0;
          const dim = focus && shown && !isActive ? 1 - 0.34 * dimAmount : 1;
          const sweepP = isActive && age > 16 ? ((age - 16) % SWEEP_PERIOD) / SWEEP_PERIOD : -1;
          const value = String(r.value ?? "");
          const valueSize = Math.min(height * 0.046, valueW / (Math.max(6, value.length) * 0.62));
          const valueColor = r.emphasis && shown ? ok : isActive ? hi : text;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                height: rowH,
                display: "flex",
                alignItems: "center",
                gap: width * 0.04,
                padding: `0 ${width * 0.016}px`,
                borderBottom: `${Math.max(1, height * 0.0016)}px solid rgba(255,255,255,0.14)`,
                borderLeft: `${height * 0.007}px solid ${isActive ? hi : "transparent"}`,
                background: `rgba(255,255,255,${0.08 * on})`,
                opacity: fadeAt(frame, start, 8) * dim,
                transform: `translate(${(1 - p) * -width * 0.035}px, ${idleY(frame, height, i, isActive ? 0.004 : 0.0018)}px) scale(${0.96 + 0.04 * Math.min(1, p)})`,
                transformOrigin: "left center",
              }}
            >
              <div style={{ width: labelW, color: text, opacity: 0.7, fontWeight: 600, fontSize: height * 0.03, letterSpacing: "0.02em" }}>{r.label}</div>
              <div style={{ flex: 1, color: valueColor, fontWeight: 800, fontSize: valueSize, whiteSpace: "nowrap" }}>{value}</div>
              {sweepP >= 0 && (
                <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: `${-30 + 150 * sweepP}%`,
                      width: "26%",
                      background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0) 100%)",
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
