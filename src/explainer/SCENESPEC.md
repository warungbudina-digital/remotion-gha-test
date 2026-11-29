# Scene-spec — kontrak data untuk `ExplainerFromSpec`

Dokumen ini adalah "menu" yang bisa ditempel langsung ke percakapan AI mana
pun (Claude-web, dsb.) saat minta dia menulis panduan animasi untuk sebuah
job — supaya hasilnya keluar sebagai **JSON terstruktur**, bukan prosa bebas
yang perlu diterjemahkan tangan. Komposisi `ExplainerFromSpec` membaca DUA
file sekaligus, pada frame-space yang sama:

1. **`<job>.remotion-props.json`** (sudah ada, dari `ir_to_remotion.py`) —
   sumber kebenaran timing & teks caption (`captions[]`). Tidak berubah.
2. **`<job>.scenespec.json`** (baru, dokumen ini) — arahan visual: karakter,
   palet warna, dan daftar "adegan" (scene) per rentang frame.

## Bentuk file

```json
{
  "version": 1,
  "palette": { "bg": "#0F172A", "text": "#FFFFFF", "ok": "#22C55E", "bad": "#F97316", "highlight": "#FACC15" },
  "characters": [
    { "id": "pemula", "label": "Raka", "color": "#F97316" },
    { "id": "pro", "label": "Sari", "color": "#22C55E" }
  ],
  "scenes": [
    { "from_frame": 0, "duration_frames": 1762, "template": "counter-reveal", "params": { "...": "..." } }
  ]
}
```

- `palette`/`characters` **opsional** (ada default masuk akal kalau kosong).
- `scenes` **wajib ada sebagai array**, tapi **boleh parsial/kosong** —
  rentang frame yang tidak dicakup satu pun scene (atau scene dengan
  `template` yang tak dikenal) otomatis fallback ke **caption-only**, nol
  error. Jadi aman menulis scene-spec sedikit demi sedikit.
- `from_frame`/`duration_frames` dalam **frame** (bukan detik), fps sama
  dengan `remotion-props.json` pasangannya (konvensi proyek ini = 30fps).

## Template yang SUDAH ADA (pustaka `src/explainer/templates/`)

| `template` | File | `params` | Cocok untuk |
|---|---|---|---|
| `counter-reveal` | `CounterReveal.jsx` | `{label, target, prefix, suffix, note, decimals}` | Angka besar count-up + label (klaim, CPM, hasil akhir) |
| `compare-split` | `CompareSplit.jsx` | `{left:{characterId?,title,bullets[]}, right:{characterId?,title,bullets[]}}` | Perbandingan 2 sisi (pemula-vs-pro, sebelum-vs-sesudah) |
| `checklist-icons` | `ChecklistIcons.jsx` | `{title?, items:[{text, ok:true\|false}]}` | Rangkuman/syarat/checklist |
| `grid-cells` | `GridCells.jsx` | `{rows, cols, filled, label?, dotsPerCell?, fillColor?, emptyColor?}` | Progres N-unit terisi bertahap (grid hari, kartu, studi-kasus) |

`characterId` di `compare-split` opsional — kalau diisi, warnanya diambil dari
`characters[]` by `id` (biar konsisten dgn skema warna karakter di seluruh
video); kalau kosong, pakai warna default template itu.

## Cara menambah template baru

1. Buat file baru di `src/explainer/templates/<NamaTemplate>.jsx` — komponen
   React murni, props `{width, height, durationInFrames, params, palette,
   characters}`, panggil `useCurrentFrame()` sendiri (Remotion otomatis beri
   frame LOKAL ke scene itu lewat `<Sequence>` pembungkusnya — jangan hitung
   offset manual). **Generik**: nol teks/warna/nama hardcoded, semua lewat
   `params`/`palette`/`characters`, supaya reusable lintas job.
2. Daftarkan 1 baris di `TEMPLATES` (`src/explainer/ExplainerVideo.jsx`) dan
   1 baris di tabel atas — tidak perlu ubah apa pun yang lain, scene-spec
   lama yang sudah ada tetap jalan tanpa perubahan.
3. Reuse primitif animasi yang sudah ada (`spring`+`interpolate` pola
   `CaptionFrame`/`CaptionLine` di `ReproVideo.jsx`, atau template lain) —
   jangan reinvent easing dari nol tiap template baru.

## Non-goals

Scene-spec TIDAK pernah mengubah timing (`from_frame`/`duration_frames`
caption) — itu tetap kontrak `remotion-props.json`. Audio/voice-over di luar
scope dokumen ini (lihat catatan di `panduan-animasi-job-3.md` soal rekam
ulang narasi — itu langkah manual terpisah, bukan bagian render).
