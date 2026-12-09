// BrollLayer -- lapis b-roll OPSIONAL di belakang grafik scene. ExplainerVideo
// sudah cat `bg` sekali di level composition (lihat ExplainerVideo.jsx) --
// layer ini duduk TEPAT DI ATAS bg itu, SEBELUM Ambient+scenes.map, jadi
// otomatis di belakang semua grafik tanpa menyentuh satu pun dari 15 template
// (lihat SCENESPEC.md soal kenapa itu pola yang murah).
//
// KONTRAK: `scenespec.broll` opsional, array item {from_frame, duration_frames,
// kind: "video"|"photo"|"still", src, freeze_at?, loop_frames?}. Di-key PER
// RENTANG FRAME (bukan indeks scene) -- bisa ganti/hapus tanpa sentuh scenes[].
// Tak ada field ini / array kosong = nol render, identik perilaku lama (additive).
//
// `loop_frames` (opsional, kind:"video" saja) = panjang 1 putaran klip sumber
// dalam frame. OffthreadVideo nol dukungan loop native (lihat docs Remotion) --
// klip stok yang lebih pendek dari durationInFrames scene akan freeze di frame
// akhir tanpa ini. Loop tanpa `times` otomatis mengulang sampai Sequence induk
// berakhir, jadi aman dipasang walau loop_frames >= durationInFrames (putar 1x biasa).
//
// Dimmer (overlay gelap polos, opacity 0.65) WAJIB di tiap item -- b-roll
// mentah di belakang teks caption/grafik bikin kontras jelek. SENGAJA TANPA
// backdropFilter blur (diukur 2x: kontrol 22dtk -> +blur(6px) 71dtk [3,2x] ->
// tanpa blur 33dtk [1,5x, final dipakai] -- lihat memori
// project_remotion_broll_feature.md). Diverifikasi ULANG 2026-12-09: full
// render job-10 (60.897 frame) dgn blur dikembalikan overrun >150mnit GHA
// timeout (mati di 72% progress, proyeksi ~206mnit vs batas 150mnit) --
// blur CSS/backdropFilter penuh-layar TETAP tak layak pada durasi video
// sepanjang ini.
//
// CaptionScrim -- gradien statis (bukan filter, bukan di dalam CaptionFrame
// yg animasi scale/opacity per caption) menutupi zona caption (ZONE.captionTop
// ke bawah, lihat motion.js) biar teks tetap terbaca di atas b-roll ramai
// (teks UI, chart, dsb). Statis sepanjang durasi item b-roll -- nol per-frame
// flicker/pulse ikut ganti-caption, nol biaya filter raster.
import { AbsoluteFill, Sequence, OffthreadVideo, Img, Freeze, Loop } from "remotion";
import { ZONE } from "./motion.js";

const Dimmer = () => (
  <AbsoluteFill
    style={{
      background: "rgba(0,0,0,0.65)",
    }}
  />
);

const CaptionScrim = () => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(to bottom, rgba(0,0,0,0) ${(ZONE.captionTop - 0.08) * 100}%, rgba(0,0,0,0.55) ${ZONE.captionTop * 100}%, rgba(0,0,0,0.55) 100%)`,
    }}
  />
);

const FILL_STYLE = { width: "100%", height: "100%", objectFit: "cover" };

const BrollItem = ({ item }) => {
  if (item.kind === "video") {
    const video = <OffthreadVideo src={item.src} muted style={FILL_STYLE} />;
    if (item.loop_frames && item.loop_frames > 0) {
      return <Loop durationInFrames={item.loop_frames}>{video}</Loop>;
    }
    return video;
  }
  if (item.kind === "photo") {
    return <Img src={item.src} style={FILL_STYLE} />;
  }
  if (item.kind === "still") {
    return (
      <Freeze frame={item.freeze_at ?? 15}>
        <OffthreadVideo src={item.src} muted style={FILL_STYLE} />
      </Freeze>
    );
  }
  return null; // kind tak dikenal -> skip diam2, pola sama dgn template tak dikenal di ExplainerVideo
};

export const BrollLayer = ({ broll }) => {
  if (!Array.isArray(broll) || broll.length === 0) return null;
  return (
    <>
      {broll.map((item, i) => {
        if (!item || !item.src || !item.kind || !item.duration_frames) return null;
        return (
          <Sequence key={"broll" + i} from={item.from_frame || 0} durationInFrames={item.duration_frames}>
            <AbsoluteFill style={{ overflow: "hidden" }}>
              <BrollItem item={item} />
              <Dimmer />
              <CaptionScrim />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </>
  );
};
