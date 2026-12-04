// BrollLayer -- lapis b-roll OPSIONAL di belakang grafik scene. ExplainerVideo
// sudah cat `bg` sekali di level composition (lihat ExplainerVideo.jsx) --
// layer ini duduk TEPAT DI ATAS bg itu, SEBELUM Ambient+scenes.map, jadi
// otomatis di belakang semua grafik tanpa menyentuh satu pun dari 15 template
// (lihat SCENESPEC.md soal kenapa itu pola yang murah).
//
// KONTRAK: `scenespec.broll` opsional, array item {from_frame, duration_frames,
// kind: "video"|"photo"|"still", src, freeze_at?}. Di-key PER RENTANG FRAME
// (bukan indeks scene) -- bisa ganti/hapus tanpa sentuh scenes[]. Tak ada
// field ini / array kosong = nol render, identik perilaku lama (additive).
//
// Dimmer (overlay gelap + blur ringan) WAJIB di tiap item -- b-roll mentah di
// belakang teks caption/grafik bikin kontras jelek; ini juga yang bikin biaya
// render terkendali (blur ringan, bukan blur berat tiap frame).
import { AbsoluteFill, Sequence, OffthreadVideo, Img, Freeze } from "remotion";

const Dimmer = () => (
  <AbsoluteFill
    style={{
      background: "rgba(0,0,0,0.55)",
      backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
    }}
  />
);

const FILL_STYLE = { width: "100%", height: "100%", objectFit: "cover" };

const BrollItem = ({ item }) => {
  if (item.kind === "video") {
    return <OffthreadVideo src={item.src} muted style={FILL_STYLE} />;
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
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </>
  );
};
