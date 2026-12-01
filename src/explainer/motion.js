// Primitif gerak + zona layout bersama. Semua deterministik dari frame.
import { interpolate, spring } from "remotion";

// Zona (fraksi kanvas). Scene hanya boleh di STAGE; caption di bawahnya; ChapterBar di atasnya.
export const ZONE = { stageTop: 0.11, stageBottom: 0.76, side: 0.06, captionTop: 0.785, captionBottom: 0.935 };

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

// Idle: elemen fokus tak pernah diam total setelah animasi masuk.
export const idleY = (frame, height, seed = 0, amp = 0.006) => Math.sin(frame / 15 + seed * 1.7) * height * amp;
export const idleScale = (frame, seed = 0, amp = 0.015) => 1 + Math.sin(frame / 13 + seed) * amp;

export const popAt = (frame, at, fps, damping = 13) =>
  frame < at ? 0 : spring({ frame: frame - at, fps, config: { damping } });
export const fadeAt = (frame, at, dur = 8) => interpolate(frame, [at, at + dur], [0, 1], CLAMP);

// Masuk = opacity + geser + skala (bukan fade polos).
export const enterStyle = (frame, at, fps, dy = 28) => {
  const p = popAt(frame, at, fps);
  return { opacity: fadeAt(frame, at), transform: `translateY(${(1 - p) * dy}px) scale(${0.9 + 0.1 * p})` };
};

// Indeks item terakhir yang `at`-nya sudah lewat (-1 kalau belum ada).
export const lastReached = (frame, items) => items.reduce((acc, it, i) => (frame >= (it.at || 0) ? i : acc), -1);
