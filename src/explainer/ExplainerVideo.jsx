// ExplainerVideo -- composition "ExplainerFromSpec", SIBLING dari ReproVideo
// (ReproFromIR), BUKAN penggantinya. ReproVideo = overlay hijau polos utk
// dikomposit nanti; ExplainerVideo = video motion-graphic JADI (karakter,
// storyboard, dll), latar warna bebas lewat `scenespec.palette.bg`.
//
// KONTRAK (sama prinsip ReproVideo.jsx): file ini TAK PERNAH menghitung ulang
// timing -- from_frame/duration_frames selalu dari data (props.json utk
// caption, scenespec.json utk scenes). Lihat SCENESPEC.md utk skema penuh +
// cara nambah template baru.
//
// FALLBACK SENGAJA: rentang frame yg tak dicakup `scenes[]` manapun (atau
// scene dgn `template` yg tak terdaftar di TEMPLATES) cukup tampilkan caption
// track seperti biasa -- scene-spec BOLEH parsial/sparse, nol crash.
import { AbsoluteFill, Sequence } from "remotion";
import { CounterReveal } from "./templates/CounterReveal.jsx";
import { CompareSplit } from "./templates/CompareSplit.jsx";
import { ChecklistIcons } from "./templates/ChecklistIcons.jsx";
import { GridCells } from "./templates/GridCells.jsx";
import { StepCards } from "./templates/StepCards.jsx";
import { FormulaSteps } from "./templates/FormulaSteps.jsx";
import { CardPool } from "./templates/CardPool.jsx";
import { StepLadder } from "./templates/StepLadder.jsx";
import { IconSpotlight } from "./templates/IconSpotlight.jsx";
import { EnergyPause } from "./templates/EnergyPause.jsx";
import { LineChart } from "./templates/LineChart.jsx";
import { TimelineCut } from "./templates/TimelineCut.jsx";
import { LevelMeters } from "./templates/LevelMeters.jsx";
import { EditCompare } from "./templates/EditCompare.jsx";
import { PhoneSafeZone } from "./templates/PhoneSafeZone.jsx";
import { SceneShell } from "./SceneShell.jsx";
import { ExplainerCaption } from "./ExplainerCaption.jsx";
import { ChapterBar } from "./ChapterBar.jsx";

// Registry template -- nambah template BARU = 1 file baru di templates/ + 1
// baris di sini, TANPA ubah apa pun yg lain (scenes lama tetap jalan).
export const TEMPLATES = {
  "counter-reveal": CounterReveal,
  "compare-split": CompareSplit,
  "checklist-icons": ChecklistIcons,
  "grid-cells": GridCells,
  "step-cards": StepCards,
  "formula-steps": FormulaSteps,
  "card-pool": CardPool,
  "step-ladder": StepLadder,
  "icon-spotlight": IconSpotlight,
  "energy-pause": EnergyPause,
  "line-chart": LineChart,
  "timeline-cut": TimelineCut,
  "level-meters": LevelMeters,
  "edit-compare": EditCompare,
  "phone-safezone": PhoneSafeZone,
};

export const ExplainerVideo = ({ width, height, captions, scenespec }) => {
  const spec = scenespec || {};
  const palette = spec.palette || {};
  const characters = spec.characters || [];
  const scenes = spec.scenes || [];
  const bg = palette.bg || "#0F172A";

  return (
    <AbsoluteFill style={{ background: bg }}>
      {scenes.map((s, i) => {
        const Comp = TEMPLATES[s.template];
        if (!Comp) return null; // template tak dikenal -> skip diam2, caption tetap tampil
        return (
          <Sequence key={"scene" + i} from={s.from_frame} durationInFrames={s.duration_frames}>
            <SceneShell index={i} durationInFrames={s.duration_frames} width={width} height={height}>
              <Comp
                width={width}
                height={height}
                durationInFrames={s.duration_frames}
                params={s.params || {}}
                palette={palette}
                characters={characters}
              />
            </SceneShell>
          </Sequence>
        );
      })}
      {(captions || []).map((c, i) => (
        <Sequence key={"cap" + i} from={c.from_frame} durationInFrames={c.duration_frames}>
          <ExplainerCaption text={c.text} durationInFrames={c.duration_frames} width={width} height={height} color={palette.text} />
        </Sequence>
      ))}
      <ChapterBar width={width} height={height} chapters={spec.chapters} palette={palette} />
    </AbsoluteFill>
  );
};
