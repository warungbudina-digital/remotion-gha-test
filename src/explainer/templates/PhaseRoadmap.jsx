// PhaseRoadmap -- papan roadmap beberapa fase berdampingan (mis. bulan 1/2/3). Fase `active`
// melebar dan memuat daftar butir yang muncul mengikuti narasi; fase `done` menyusut + tanda
// centang; fase `idle` redup. Papan yang SAMA dipakai ulang di beberapa scene berurutan dgn
// `state` berbeda, jadi penonton selalu melihat posisi mereka di peta besar.
// Generik: nol teks/warna hardcoded. Kotak sengaja bersudut tajam dgn garis aksen atas
// (bukan kartu bulat berbayang generik).
//
// params: { title?, phases:[{label, goal?, state?:"active"|"done"|"idle", bullets?:[{text, at?}]}], footnote? }
//   state   = "active" (default utk fase pertama bila tak ada yg active), "done", "idle"
//   bullets = hanya ditampilkan di fase active; butir terbaru disorot, sebelumnya meredup halus
//   bullets[].at = frame lokal (default 10 + i*14)
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { CLAMP, idleY, idleScale, popAt, fadeAt, enterStyle } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";

const SWEEP_PERIOD = 90;

export const PhaseRoadmap = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, phases = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";
  const ok = palette.ok || "#22C55E";

  const hasActive = phases.some((p) => p.state === "active");
  const stateOf = (p, i) => p.state || (!hasActive && i === 0 ? "active" : "idle");
  const boardW = width * 0.88;
  const gap = width * 0.014;
  const weights = phases.map((p, i) => (stateOf(p, i) === "active" ? 2.5 : 1));
  const wSum = weights.reduce((a, b) => a + b, 0) || 1;
  const usable = boardW - gap * Math.max(0, phases.length - 1);
  const colW = weights.map((w) => (w / wSum) * usable);
  const boardH = height * (title ? 0.55 : 0.6);

  return (
    <Stage width={width} height={height} gap={0.03}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", gap, width: boardW, height: boardH, fontFamily: sansFont, alignItems: "stretch" }}>
        {phases.map((ph, pi) => {
          const state = stateOf(ph, pi);
          const isActive = state === "active";
          const isDone = state === "done";
          const color = isDone ? ok : isActive ? hi : "rgba(255,255,255,0.4)";
          const enter = enterStyle(frame, 2 + pi * 4, fps, 36);
          const bullets = isActive ? ph.bullets || [] : [];
          const starts = bullets.map((b, i) => b.at ?? 10 + i * 14);
          let latest = -1;
          starts.forEach((s, i) => {
            if (frame >= s && (latest < 0 || s >= starts[latest])) latest = i;
          });
          const sinceLatest = latest >= 0 ? frame - starts[latest] : 0;
          const dimT = interpolate(sinceLatest, [0, 12], [0, 1], CLAMP);
          const badge = height * 0.056;
          return (
            <div key={pi} style={{ ...enter, width: colW[pi], flexShrink: 0 }}>
              <div
                style={{
                  position: "relative",
                  height: "100%",
                  boxSizing: "border-box",
                  borderTop: `${height * 0.012}px solid ${color}`,
                  background: isActive ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.045)",
                  boxShadow: isActive ? `0 0 ${height * (0.026 + 0.012 * Math.sin(frame / 11))}px ${hi}55` : "none",
                  padding: `${height * 0.022}px ${width * (isActive ? 0.018 : 0.012)}px`,
                  display: "flex",
                  flexDirection: "column",
                  gap: height * 0.018,
                  transform: `translateY(${idleY(frame, height, pi, isActive ? 0.006 : 0.003)}px)`,
                  opacity: isActive ? 1 : isDone ? 0.82 : 0.6,
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: width * 0.01 }}>
                  <div
                    style={{
                      width: badge,
                      height: badge,
                      borderRadius: "50%",
                      background: color,
                      color: ink,
                      fontWeight: 800,
                      fontSize: badge * 0.55,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      transform: `scale(${(isDone ? Math.min(1.12, popAt(frame, 6 + pi * 4, fps, 10)) : 1) * idleScale(frame, pi, isActive ? 0.05 : 0.03)})`,
                    }}
                  >
                    {isDone ? (
                      <svg width={badge * 0.62} height={badge * 0.62} viewBox="0 0 24 24">
                        <path d="M5 12.5l5 5 9-10" stroke={ink} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      pi + 1
                    )}
                  </div>
                  <div style={{ color: text, fontWeight: 800, fontSize: height * (isActive ? 0.046 : 0.036), lineHeight: 1.1 }}>{ph.label}</div>
                </div>
                {ph.goal && <div style={{ color: isActive ? hi : text, opacity: isActive ? 1 : 0.8, fontWeight: 700, fontSize: height * (isActive ? 0.032 : 0.026), lineHeight: 1.2 }}>{ph.goal}</div>}
                {isActive && (
                  <div style={{ display: "flex", flexDirection: "column", gap: height * 0.016, marginTop: height * 0.006 }}>
                    {bullets.map((b, bi) => {
                      const s = starts[bi];
                      const isLatest = bi === latest;
                      const age = frame - s;
                      const on = isLatest ? interpolate(age, [0, 10], [0, 1], CLAMP) : 0;
                      const dim = frame >= s && !isLatest ? 1 - 0.3 * dimT : 1;
                      const sweepP = isLatest && age > 18 ? ((age - 18) % SWEEP_PERIOD) / SWEEP_PERIOD : -1;
                      return (
                        <div
                          key={bi}
                          style={{
                            ...enterStyle(frame, s, fps, 24),
                            opacity: fadeAt(frame, s, 8) * dim,
                          }}
                        >
                          <div
                            style={{
                              position: "relative",
                              display: "flex",
                              alignItems: "flex-start",
                              gap: width * 0.009,
                              padding: `${height * 0.005}px ${width * 0.008}px`,
                              background: `rgba(255,255,255,${0.08 * on})`,
                              transform: `translateY(${idleY(frame, height, bi, isLatest ? 0.003 : 0.0015)}px) scale(${1 + 0.02 * on})`,
                              transformOrigin: "left center",
                              overflow: "hidden",
                            }}
                          >
                            <div style={{ width: height * 0.014, height: height * 0.014, marginTop: height * 0.012, background: hi, flexShrink: 0, transform: `rotate(45deg) scale(${1 + 0.25 * on})` }} />
                            <div style={{ color: text, fontWeight: 700, fontSize: height * 0.032, lineHeight: 1.22 }}>{b.text}</div>
                            {sweepP >= 0 && (
                              <div style={{ position: "absolute", top: 0, bottom: 0, left: `${-30 + 150 * sweepP}%`, width: "26%", background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0) 100%)", pointerEvents: "none" }} />
                            )}
                          </div>
                        </div>
                      );
                    })}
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
