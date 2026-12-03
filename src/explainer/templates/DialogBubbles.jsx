// DialogBubbles -- gelembung ucapan/komentar yang muncul satu per satu, dengan
// titik "mengetik" yang memantul sebelum tiap gelembung ucapan. Dipakai untuk
// momen CERITA di narasi (kutipan penonton, keraguan pemula, komentar) --
// bentuk visual yang belum ada di pustaka: bukan daftar, bukan grafik.
//
// Generik: nol teks/warna/nama hardcoded. Teks gelembung = KUTIPAN yang memang
// diucapkan di narasi (isi dari `params`), bukan karangan baru.
//
// params: {
//   title?,
//   speakers?: { left?: {characterId?, label?}, right?: {characterId?, label?} },
//   bubbles: [{ text, at, side?: "left"|"right" (default "left"),
//               kind?: "quote" (default, gelembung ucapan + titik mengetik)
//                    | "note"  (pil sorotan di tengah, tanpa avatar/tanda mengetik),
//               typing?: frame (lama titik mengetik sebelum `at`, default 20) }],
//   footnote?
// }
//   at = frame lokal. `characterId` -> CharacterFigure (warna/aksesori dari characters[]);
//   tanpa characterId -> avatar siluet netral. Avatar sisi hanya tampil kalau ada
//   gelembung di sisi itu atau `speakers.<sisi>` diisi.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { idleY, idleScale, CLAMP } from "../motion.js";
import { Title, Footnote } from "./Text.jsx";
import { CharacterFigure } from "./CharacterFigure.jsx";

const findCharacter = (characters, id) => (characters || []).find((c) => c.id === id);

const NeutralAvatar = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill="rgba(255,255,255,0.1)" />
    <circle cx="50" cy="38" r="17" fill={color} />
    <path d="M18 88c2-20 15-30 32-30s30 10 32 30" fill={color} />
  </svg>
);

const TypingDots = ({ frame, height, color }) => (
  <div style={{ display: "flex", gap: height * 0.012, alignItems: "center", height: height * 0.04 }}>
    {[0, 1, 2].map((d) => (
      <div
        key={d}
        style={{
          width: height * 0.018,
          height: height * 0.018,
          borderRadius: "50%",
          background: color,
          opacity: 0.85,
          transform: `translateY(${-Math.abs(Math.sin((frame + d * 5) / 5)) * height * 0.014}px)`,
        }}
      />
    ))}
  </div>
);

export const DialogBubbles = ({ width, height, params = {}, palette = {}, characters = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, speakers = {}, bubbles = [], footnote } = params;
  const text = palette.text || "#FFFFFF";
  const ink = palette.bg || "#0F172A";
  const hi = palette.highlight || "#FACC15";

  const sideOf = (b) => (b.side === "right" ? "right" : "left");
  const quoteSides = new Set(bubbles.filter((b) => b.kind !== "note").map(sideOf));
  const avatarFor = (side) => {
    const sp = speakers[side] || {};
    const ch = findCharacter(characters, sp.characterId);
    return { show: quoteSides.has(side) || !!speakers[side], label: sp.label, ch };
  };

  // Bubble terakhir yang sudah muncul = fokus; sebelumnya meredup halus.
  let active = -1;
  bubbles.forEach((b, i) => {
    if (frame >= b.at && (active < 0 || b.at >= bubbles[active].at)) active = i;
  });
  const sinceActive = active >= 0 ? frame - bubbles[active].at : 0;
  const dimAmount = interpolate(sinceActive, [0, 12], [0, 1], CLAMP);

  // Denyut avatar: berdenyut sebentar saat gelembung sisinya muncul.
  const lastAtBySide = { left: -999, right: -999 };
  bubbles.forEach((b) => {
    if (b.kind !== "note" && frame >= b.at) lastAtBySide[sideOf(b)] = Math.max(lastAtBySide[sideOf(b)], b.at);
  });
  const speakingPulse = (side) => Math.max(0, 1 - (frame - lastAtBySide[side]) / 24);

  const avatarH = height * 1.12; // CharacterFigure memakai height*0.18 -> ~0,2 tinggi kanvas
  const renderAvatar = (side) => {
    const a = avatarFor(side);
    if (!a.show) return <div style={{ width: width * 0.12 }} />;
    const color = a.ch?.color || "rgba(255,255,255,0.55)";
    const pulse = speakingPulse(side);
    return (
      <div style={{ width: width * 0.12, display: "flex", flexDirection: "column", alignItems: "center", gap: height * 0.012, transform: `scale(${1 + 0.08 * pulse})` }}>
        {a.ch ? (
          <CharacterFigure color={color} height={avatarH} accessory={a.ch.accessory} />
        ) : (
          <div style={{ transform: `translateY(${idleY(frame, height, side === "left" ? 0 : 1, 0.006)}px)` }}>
            <NeutralAvatar size={height * 0.14} color={color} />
          </div>
        )}
        {(a.label || a.ch?.label) && (
          <div style={{ color: text, fontFamily: sansFont, fontWeight: 700, fontSize: height * 0.026, textAlign: "center" }}>{a.label || a.ch.label}</div>
        )}
      </div>
    );
  };

  return (
    <Stage width={width} height={height} gap={0.02}>
      <Title height={height} color={text}>{title}</Title>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
        {renderAvatar("left")}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: height * 0.022, padding: `0 ${width * 0.015}px` }}>
          {bubbles.map((b, i) => {
            const side = sideOf(b);
            const isNote = b.kind === "note";
            const ch = findCharacter(characters, (speakers[side] || {}).characterId);
            const tint = ch?.color;
            const typingLen = b.typing ?? 20;
            const typing = !isNote && frame >= b.at - typingLen && frame < b.at;
            const shown = frame >= b.at;
            const pop = shown ? Math.min(1.06, spring({ frame: frame - b.at, fps, config: { damping: 13 } })) : 0;
            const isActive = i === active;
            const dim = shown && !isActive ? 1 - 0.32 * dimAmount : 1;
            const align = isNote ? "center" : side === "left" ? "flex-start" : "flex-end";
            return (
              <div key={i} style={{ display: "flex", justifyContent: align, minHeight: height * (isNote ? 0.07 : 0.095) }}>
                {typing && (
                  <div style={{ alignSelf: "center", background: "rgba(255,255,255,0.12)", borderRadius: height * 0.03, padding: `${height * 0.014}px ${width * 0.014}px` }}>
                    <TypingDots frame={frame} height={height} color={tint || text} />
                  </div>
                )}
                {shown && (
                  <div
                    style={{
                      opacity: Math.min(1, pop * 1.4) * dim,
                      transform: `translateY(${(1 - Math.min(1, pop)) * 18 + idleY(frame, height, i, isActive ? 0.006 : 0.002)}px) scale(${(0.9 + 0.1 * Math.min(1, pop)) * (isNote ? idleScale(frame, i, 0.025) : 1)})`,
                      transformOrigin: isNote ? "center" : side === "left" ? "left center" : "right center",
                      maxWidth: width * (isNote ? 0.62 : 0.5),
                      background: isNote ? hi : tint ? `${tint}33` : "rgba(255,255,255,0.14)",
                      borderLeft: !isNote && side === "left" ? `${height * 0.008}px solid ${tint || "rgba(255,255,255,0.55)"}` : undefined,
                      borderRight: !isNote && side === "right" ? `${height * 0.008}px solid ${tint || "rgba(255,255,255,0.55)"}` : undefined,
                      borderRadius: height * 0.022,
                      padding: `${height * 0.014}px ${width * 0.016}px`,
                      color: isNote ? ink : text,
                      fontFamily: sansFont,
                      fontWeight: isNote ? 800 : 700,
                      fontSize: height * (isNote ? 0.036 : 0.038),
                      lineHeight: 1.2,
                      textAlign: isNote ? "center" : "left",
                    }}
                  >
                    {b.text}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {renderAvatar("right")}
      </div>
      <Footnote height={height} color={text}>{footnote}</Footnote>
    </Stage>
  );
};
