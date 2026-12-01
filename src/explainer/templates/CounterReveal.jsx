// CounterReveal -- angka besar count-up + label. Generik: nol teks/angka
// hardcoded, semua lewat `params`. Dipakai utk adegan "Hook" job-3 (penghitung
// "~Rp30 juta"), tapi reusable utk adegan lain yg butuh reveal-angka (CPM,
// studi kasus, dll) -- itu tujuannya, bukan 1 komponen per adegan.
//
// params: { label, target, prefix="", suffix="", note="", decimals=0, footnote? }
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { Stage } from "../Stage.jsx";
import { idleY, idleScale } from "../motion.js";
import { Footnote } from "./Text.jsx";

export const CounterReveal = ({ durationInFrames, width, height, params = {}, palette = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const {
    label = "",
    target = 0,
    prefix = "",
    suffix = "",
    note = "",
    decimals = 0,
  } = params;
  const bg = palette.bg || "#0F172A";
  const text = palette.text || "#FFFFFF";
  const highlight = palette.highlight || "#FACC15";

  const countFrames = Math.min(durationInFrames, Math.round(fps * 1.6));
  const progress = interpolate(frame, [0, countFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const value = target * progress;
  const scale = spring({ frame, fps, config: { damping: 12 } });
  const labelFade = interpolate(frame, [0, Math.min(10, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <Stage width={width} height={height}>
      {label && (
        <div
          style={{
            opacity: labelFade,
            color: text,
            fontFamily: sansFont,
            fontSize: height * 0.045,
            fontWeight: 600,
            letterSpacing: "0.02em",
            textAlign: "center",
          }}
        >
          {label}
        </div>
      )}
      <div
        style={{
          transform: `translateY(${idleY(frame, height)}px) scale(${scale * idleScale(frame)})`,
          color: highlight,
          fontFamily: sansFont,
          fontWeight: 800,
          fontSize: height * 0.14,
          lineHeight: 1,
          textAlign: "center",
        }}
      >
        {prefix}
        {decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString("id-ID")}
        {suffix}
      </div>
      {note && (
        <div
          style={{
            opacity: labelFade,
            color: text,
            fontFamily: sansFont,
            fontSize: height * 0.032,
            fontWeight: 400,
            textAlign: "center",
            maxWidth: width * 0.7,
          }}
        >
          {note}
        </div>
      )}
      <Footnote height={height} color={text}>{params.footnote}</Footnote>
    </Stage>
  );
};
