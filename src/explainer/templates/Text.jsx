// Teks bersama antar-template (judul + catatan kaki). Bukan template, tak didaftarkan.
import { useCurrentFrame, useVideoConfig } from "remotion";
import { sansFont } from "../../ReproVideo.jsx";
import { enterStyle, fadeAt } from "../motion.js";

export const Title = ({ children, height, color, at = 0, size = 0.046 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!children) return null;
  return (
    <div style={{ ...enterStyle(frame, at, fps, 18), color, fontFamily: sansFont, fontWeight: 800, fontSize: height * size, textAlign: "center" }}>
      {children}
    </div>
  );
};

export const Footnote = ({ children, height, color, at = 8 }) => {
  const frame = useCurrentFrame();
  if (!children) return null;
  return (
    <div style={{ opacity: fadeAt(frame, at) * 0.75, color, fontFamily: sansFont, fontWeight: 500, fontSize: height * 0.024, textAlign: "center" }}>
      {children}
    </div>
  );
};
