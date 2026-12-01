// SceneShell -- transisi bermotivasi antar-beat: masuk bergeser, keluar terdorong.
// Arah bergantian supaya tempo tak monoton.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP } from "./motion.js";

const DIRS = [[1, 0], [0, 1], [-1, 0]];

export const SceneShell = ({ index, durationInFrames, width, height, children }) => {
  const frame = useCurrentFrame();
  const [x, y] = DIRS[index % DIRS.length];
  const inP = interpolate(frame, [0, 12], [0, 1], CLAMP);
  const outP = interpolate(frame, [durationInFrames - 9, durationInFrames], [0, 1], CLAMP);
  const ease = 1 - Math.pow(1 - inP, 3);
  const k = (1 - ease) - outP * outP;
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(ease, 1 - outP),
        transform: `translate(${x * k * width * 0.04}px, ${y * k * height * 0.05}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
