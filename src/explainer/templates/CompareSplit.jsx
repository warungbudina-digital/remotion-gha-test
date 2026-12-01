// CompareSplit -- 2 kolom split-screen, tiap kolom {title, bullets[]} muncul
// staggered. Generik: bisa dipakai utk "siapa pemula vs pro" (job-3) ATAUPUN
// perbandingan A-vs-B apa pun di job lain (sebelum-vs-sesudah, murah-vs-mahal).
//
// Kalau `characterId` diisi (lookup ke `characters[]` scenespec) -> render
// CharacterFigure (mascot SVG beranimasi, ambil `color`+`accessory` dari
// definisi karakter itu). Kalau TIDAK diisi -> fallback lingkaran polos warna
// aksen (dipakai saat perbandingan bukan soal "karakter", mis. produk A-vs-B).
//
// params: { left: {characterId?, title, bullets:[], at?:[]}, right: {...} }  (at = frame lokal per bullet)
import { interpolate, useCurrentFrame } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { ZONE, idleY } from "../motion.js";
import { CharacterFigure } from "./CharacterFigure.jsx";

const findCharacter = (characters, id) => (characters || []).find((c) => c.id === id);

const Column = ({ side, frame, width, height, text, divider }) => {
  const { title, bullets = [], color, accessory, hasCharacter } = side;
  return (
    <div
      style={{
        position: "absolute",
        top: height * ZONE.stageTop,
        height: height * (ZONE.stageBottom - ZONE.stageTop),
        [divider === "left" ? "left" : "right"]: 0,
        width: width / 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: height * 0.02,
        gap: height * 0.025,
      }}
    >
      {hasCharacter ? (
        <CharacterFigure color={color} height={height} accessory={accessory} />
      ) : (
        <div
          style={{
            width: height * 0.09,
            height: height * 0.09,
            borderRadius: "50%",
            background: color,
            transform: `translateY(${idleY(frame, height, divider === "left" ? 0 : 1, 0.008)}px)`,
          }}
        />
      )}
      <div style={{ color: text, fontFamily: sansFont, fontWeight: 800, fontSize: height * 0.045 }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: height * 0.015, paddingLeft: width * 0.06, paddingRight: width * 0.06 }}>
        {bullets.map((b, i) => {
          const start = side.at?.[i] ?? 10 + i * 8;
          const op = interpolate(frame, [start, start + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const dx = interpolate(frame, [start, start + 10], [16, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                opacity: op,
                transform: `translate(${dx}px, ${idleY(frame, height, i + 2, 0.003)}px)`,
                color: text,
                fontFamily: sansFont,
                fontSize: height * 0.034,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              {b}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CompareSplit = ({ width, height, params = {}, palette = {}, characters = [] }) => {
  const frame = useCurrentFrame();
  const text = palette.text || "#FFFFFF";
  const { left = {}, right = {} } = params;
  const leftChar = findCharacter(characters, left.characterId);
  const rightChar = findCharacter(characters, right.characterId);
  const leftSide = {
    ...left,
    color: leftChar?.color || "#F97316",
    accessory: leftChar?.accessory,
    hasCharacter: !!left.characterId,
  };
  const rightSide = {
    ...right,
    color: rightChar?.color || "#22C55E",
    accessory: rightChar?.accessory,
    hasCharacter: !!right.characterId,
  };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          top: height * ZONE.stageTop,
          height: height * (ZONE.stageBottom - ZONE.stageTop),
          left: "50%",
          width: 2,
          background: "rgba(255,255,255,0.15)",
        }}
      />
      <Column side={leftSide} frame={frame} width={width} height={height} text={text} divider="left" />
      <Column side={rightSide} frame={frame} width={width} height={height} text={text} divider="right" />
    </div>
  );
};
