// VolumeRows -- beberapa baris "ubin": tiap ubin = 1 unit (video, klip, percobaan), sebagian
// ubin menjadi "hit" (yang berhasil/naik). Membandingkan JUMLAH percobaan vs jumlah hasil:
// sedikit-tapi-sempurna vs banyak-tapi-cukup-baik. Generik: label, angka, dan tag semua
// lewat params -- bukan khusus clipper.
//
// Gerak: ubin pop bergantian per baris; sesudah `hitAt` ubin hit menyala (highlight) dan
// membesar, ubin lain meredup; hit terus berdenyut + bercahaya; ubin lain bernapas pelan.
//
// params: { title?, rows:[{
//     label, sub?, total, hits?:[indeks ubin], perLine?, tag?, at?, hitAt?,
//     result?:{text, at?, tone?:"ok"|"bad"} }], footnote? }
//   at      = frame lokal baris mulai muncul (default 6 + i*20)
//   hitAt   = frame lokal ubin hit menyala (default at + total*2.5 + 24)
//   perLine = ubin per baris (default 10, atau total bila lebih sedikit)
//   tag     = teks kecil di atas chip hasil (mis. "per bulan")
//   result  = chip hasil di sisi kanan
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const TILE_STEP = 2.5; // frame antar-ubin saat muncul

export const VolumeRows = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, rows = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";

  return (
    <Stage width={width} height={height} gap={0.045}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: height * 0.05, width: width * 0.86, fontFamily: sansFont }}>
        {rows.map((r, ri) => {
          const at = r.at ?? 6 + ri * 20;
          const total = Math.max(1, r.total || 1);
          const perLine = Math.max(1, r.perLine || Math.min(10, total));
          const lines = Math.ceil(total / perLine);
          const tile = Math.min(height * 0.056, (width * 0.4) / (perLine * 1.3));
          const gap = tile * 0.3;
          const hits = r.hits || [];
          const hitAt = r.hitAt ?? at + total * TILE_STEP + 24;
          const lit = frame >= hitAt;
          const result = r.result;
          const resultAt = result ? result.at ?? hitAt + 10 : 0;
          const resultColor = result && result.tone === "bad" ? bad : ok;
          return (
            <div key={ri} style={{ display: "flex", alignItems: "center", gap: width * 0.025 }}>
              <div style={{ ...enterStyle(frame, at, fps, 30), width: width * 0.22, flexShrink: 0 }}>
                <div style={{ transform: `translateY(${idleY(frame, height, ri, 0.004)}px)` }}>
                  <div style={{ color: text, fontWeight: 800, fontSize: height * 0.044 }}>{r.label}</div>
                  {r.sub && <div style={{ color: text, opacity: 0.72, fontWeight: 600, fontSize: height * 0.026, marginTop: height * 0.006, lineHeight: 1.2 }}>{r.sub}</div>}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${perLine}, ${tile}px)`, gap, width: perLine * tile + (perLine - 1) * gap, flexShrink: 0 }}>
                {Array.from({ length: total }).map((_, i) => {
                  const start = at + 4 + i * TILE_STEP;
                  const p = popAt(frame, start, fps, 12);
                  const isHit = hits.includes(i);
                  const litP = lit ? Math.min(1, popAt(frame, hitAt + (isHit ? hits.indexOf(i) * 6 : 0), fps, 12)) : 0;
                  const base = 0.55 + 0.45 * (1 - litP * (isHit ? 0 : 0.7));
                  const bob = idleY(frame, height, i * 0.6 + ri, 0.004);
                  const pulse = isHit && lit ? 1 + 0.07 * Math.sin(frame / 7 + i) : 1;
                  return (
                    <div
                      key={i}
                      style={{
                        width: tile,
                        height: tile,
                        borderRadius: tile * 0.14,
                        background: isHit && lit ? hi : "rgba(255,255,255,0.22)",
                        opacity: fadeAt(frame, start, 6) * base,
                        boxShadow: isHit && lit ? `0 0 ${tile * (0.35 + 0.2 * Math.sin(frame / 9))}px ${hi}` : "none",
                        transform: `translateY(${bob}px) scale(${p * (1 + 0.22 * litP * (isHit ? 1 : 0)) * pulse * idleScale(frame, i * 0.5, 0.02)})`,
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: height * 0.008, minHeight: lines * (tile + gap) }}>
                {r.tag && <div style={{ opacity: fadeAt(frame, at + 6) * 0.72, color: text, fontWeight: 600, fontSize: height * 0.026 }}>{r.tag}</div>}
                {result && frame >= resultAt - 1 && (
                  <div style={{ ...enterStyle(frame, resultAt, fps, 22), alignSelf: "flex-start" }}>
                    <div
                      style={{
                        background: resultColor,
                        color: ink,
                        fontWeight: 800,
                        fontSize: height * 0.034,
                        padding: `${height * 0.008}px ${width * 0.011}px`,
                        transform: `translateY(${idleY(frame, height, ri + 3, 0.006)}px) scale(${idleScale(frame, ri, 0.03)})`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {result.text}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
