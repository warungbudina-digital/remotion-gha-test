// Stage -- wadah semua scene: menjamin objek berada di atas zona subtitle + margin aman.
import { ZONE } from "./motion.js";

export const Stage = ({ width, height, children, gap = 0.025 }) => (
  <div
    data-stage=""
    style={{
      position: "absolute",
      top: height * ZONE.stageTop,
      height: height * (ZONE.stageBottom - ZONE.stageTop),
      left: width * ZONE.side,
      width: width * (1 - 2 * ZONE.side),
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: height * gap,
    }}
  >
    {children}
  </div>
);
