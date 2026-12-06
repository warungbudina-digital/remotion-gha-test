// SegmentBar -- satu batang horizontal dibagi segmen sebanding bobotnya (struktur video,
// pembagian waktu, porsi 70/30). Segmen tumbuh bergantian; yang terbaru disorot dan
// keterangannya (`note`) tampil di kotak bawah; sesudah semua muncul, sorotan berkeliling
// segmen bergantian sehingga batang tak pernah diam. Generik: nol teks/warna hardcoded.
//
// params: { title?, segments:[{label, sub?, note?, weight, at?, tone?}], minShare?, cycle?, footnote? }
//   weight   = bobot lebar relatif (BUKAN klaim durasi; hanya proporsi gambar)
//   sub      = teks kecil tepat di bawah segmen (mis. rentang waktu)
//   note     = kalimat penjelas di kotak bawah saat segmen ini yang disorot
//   tone     = "hi" | "ok" | "bad" | "neutral" (default berputar hi, ok, bad)
//   minShare = lebar minimum tiap segmen (fraksi batang, default 0.14) supaya label muat
//   cycle    = true (default) | false -> matikan sorotan berkeliling setelah semua muncul
//   at       = frame lokal segmen mulai tumbuh (default 6 + i*12)
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, popAt, fadeAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const CYCLE_FRAMES = 54; // ~1,8 dtk per segmen saat berkeliling

export const SegmentBar = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, segments = [], minShare = 0.14, cycle = true, footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const colors = { hi: palette.highlight || "#FACC15", ok: palette.ok || "#22C55E", bad: palette.bad || "#F97316", neutral: "rgba(255,255,255,0.78)" };
  const order = ["hi", "ok", "bad"];

  const n = segments.length;
  const barW = width * 0.84;
  const gap = width * 0.006;
  const raw = segments.map((s) => Math.max(minShare, (s.weight || 1) / Math.max(1, segments.reduce((a, b) => a + (b.weight || 1), 0))));
  const rawSum = raw.reduce((a, b) => a + b, 0) || 1;
  const usable = barW - gap * Math.max(0, n - 1);
  const widths = raw.map((v) => (v / rawSum) * usable);

  const starts = segments.map((s, i) => s.at ?? 6 + i * 12);
  let latest = -1;
  starts.forEach((s, i) => {
    if (frame >= s && (latest < 0 || s >= starts[latest])) latest = i;
  });
  const lastStart = starts.length ? Math.max(...starts) : 0;
  const settle = lastStart + 60;
  const cycling = cycle && n > 0 && frame >= settle;
  const focus = cycling ? Math.floor((frame - settle) / CYCLE_FRAMES) % n : latest;
  const focusSince = cycling ? settle + Math.floor((frame - settle) / CYCLE_FRAMES) * CYCLE_FRAMES : latest >= 0 ? starts[latest] : 0;
  const note = focus >= 0 && segments[focus] ? segments[focus].note : "";
  const barH = height * 0.12;

  return (
    <Stage width={width} height={height} gap={0.05}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ width: barW, display: "flex", flexDirection: "column", gap: height * 0.02, fontFamily: sansFont }}>
        <div style={{ display: "flex", gap, height: barH * 1.35, alignItems: "flex-end" }}>
          {segments.map((s, i) => {
            const tone = s.tone || order[i % order.length];
            const color = colors[tone] || colors.hi;
            const p = Math.min(1, popAt(frame, starts[i], fps, 16));
            const isFocus = i === focus && frame >= starts[i];
            // Sorotan halus: segmen fokus menyala 0->1, segmen fokus sebelumnya meredup 1->0 (indeks sebelumnya, melingkar).
            const t = interpolate(frame - focusSince, [0, 10], [0, 1], CLAMP);
            const prevFocus = focus >= 0 ? (focus - 1 + n) % n : -1;
            const amt = focus < 0 ? 1 : isFocus ? t : i === prevFocus && frame >= starts[i] ? 1 - t : 0;
            const lift = isFocus ? t : i === prevFocus ? 1 - t : 0;
            const dim = focus < 0 ? 1 : 0.58 + 0.42 * amt;
            const labelSize = Math.min(height * 0.046, widths[i] / (Math.max(3, (s.label || "").length) * 0.66));
            return (
              <div key={i} style={{ width: widths[i], flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
                <div
                  style={{
                    width: "100%",
                    height: barH,
                    background: color,
                    color: ink,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: labelSize,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    opacity: fadeAt(frame, starts[i], 6) * dim,
                    transformOrigin: "left bottom",
                    transform: `translateY(${-height * 0.014 * lift + idleY(frame, height, i, isFocus ? 0.006 : 0.002)}px) scaleX(${p}) scaleY(${1 + 0.1 * lift})`,
                    boxShadow: isFocus ? `0 0 ${height * (0.03 + 0.014 * Math.sin(frame / 9)) * t}px ${color}` : "none",
                  }}
                >
                  <span style={{ opacity: fadeAt(frame, starts[i] + 6, 8) }}>{s.label}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap }}>
          {segments.map((s, i) => (
            <div
              key={i}
              style={{
                width: widths[i],
                flexShrink: 0,
                textAlign: "center",
                color: text,
                fontWeight: 700,
                fontSize: Math.min(height * 0.03, widths[i] / (Math.max(4, (s.sub || "").length) * 0.6)),
                opacity: fadeAt(frame, starts[i] + 8, 8) * (i === focus ? 1 : 0.62),
                whiteSpace: "nowrap",
              }}
            >
              {s.sub}
            </div>
          ))}
        </div>
      </div>
      <div style={{ height: height * 0.11, width: width * 0.72, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {note && focus >= 0 && (
          <div key={focus} style={{ ...enterStyle(frame, focusSince + 2, fps, 18) }}>
            <div
              style={{
                borderLeft: `${width * 0.005}px solid ${colors[segments[focus].tone || order[focus % order.length]] || colors.hi}`,
                background: "rgba(255,255,255,0.08)",
                padding: `${height * 0.014}px ${width * 0.018}px`,
                color: text,
                fontFamily: sansFont,
                fontWeight: 600,
                fontSize: height * 0.034,
                lineHeight: 1.25,
                transform: `translateY(${idleY(frame, height, 3, 0.004)}px)`,
              }}
            >
              {note}
            </div>
          </div>
        )}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
