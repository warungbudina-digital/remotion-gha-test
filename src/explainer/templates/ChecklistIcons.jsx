// ChecklistIcons -- list vertikal item + ikon centang/silang, staggered
// reveal. Generik: dipakai utk "Rangkuman 1" job-3, tapi cocok utk rangkuman/
// syarat/checklist apa pun di job lain.
//
// params: { title?, items: [{ text, ok: true|false }] }
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";

const Icon = ({ ok, color, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="11" fill={color} />
    {ok ? (
      <path d="M7 12.5l3 3 7-7" stroke="#0F172A" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M8 8l8 8M16 8l-8 8" stroke="#0F172A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    )}
  </svg>
);

export const ChecklistIcons = ({ width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title = "", items = [] } = params;
  const text = palette.text || "#FFFFFF";
  const ok = palette.ok || "#22C55E";
  const bad = palette.bad || "#F97316";
  const titleFade = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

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
      {title && (
        <div style={{ opacity: titleFade, color: text, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.05, marginBottom: height * 0.015 }}>
          {title}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: height * 0.022 }}>
        {items.map((it, i) => {
          const start = 12 + i * 10;
          const scale = spring({ frame: Math.max(0, frame - start), fps, config: { damping: 14 } });
          const op = interpolate(frame, [start, start + 6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                opacity: op,
                transform: `scale(${scale})`,
                display: "flex",
                alignItems: "center",
                gap: width * 0.018,
              }}
            >
              <Icon ok={it.ok !== false} color={it.ok !== false ? ok : bad} size={height * 0.04} />
              <div style={{ color: text, fontFamily: sansFont, fontSize: height * 0.03, maxWidth: width * 0.6 }}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
