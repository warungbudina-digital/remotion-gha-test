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
    { "id": "pro", "label": "Sari", "color": "#22C55E", "accessory": "clipboard" }
  ],
  "chapters": [
    { "label": "Campaign", "from_frame": 0 },
    { "label": "Konsisten", "from_frame": 17366 },
    { "label": "Kualitas", "from_frame": 31787 }
  ],
  "scenes": [
    { "from_frame": 0, "duration_frames": 1762, "template": "counter-reveal", "params": { "...": "..." } }
  ]
}
```

- `palette`/`characters`/`chapters` **semua opsional** (ada default masuk
  akal kalau kosong, atau nol render untuk `chapters`).
- `scenes` **wajib ada sebagai array**, tapi **boleh parsial/kosong** —
  rentang frame yang tidak dicakup satu pun scene (atau scene dengan
  `template` yang tak dikenal) otomatis fallback ke **caption-only**, nol
  error. Jadi aman menulis scene-spec sedikit demi sedikit.
- `from_frame`/`duration_frames` dalam **frame** (bukan detik), fps sama
  dengan `remotion-props.json` pasangannya (konvensi proyek ini = 30fps).
- `characters[].accessory` opsional, string. Baru `"clipboard"` yang
  diimplementasikan (`CharacterFigure.jsx`) — nilai lain diabaikan diam-diam
  (karakter tetap tampil, cuma tanpa aksesori).
- `chapters` **persisten SEPANJANG video** (bukan terikat 1 scene) — dipakai
  `ChapterBar` untuk "penanda bab" (lihat tabel di bawah). Tiap entri cukup
  `label`+`from_frame` (frame mulai bab itu); durasinya otomatis = jarak ke
  `from_frame` bab berikutnya, bab terakhir sampai akhir video. Kosongkan
  array ini (atau hilangkan field-nya) kalau video tak punya struktur babak.

## Template yang SUDAH ADA (pustaka `src/explainer/templates/`)

| `template` | File | `params` | Cocok untuk |
|---|---|---|---|
| `counter-reveal` | `CounterReveal.jsx` | `{label, target, prefix, suffix, note, decimals}` | Angka besar count-up + label (klaim, CPM, hasil akhir) |
| `compare-split` | `CompareSplit.jsx` | `{left:{characterId?,title,bullets[]}, right:{characterId?,title,bullets[]}}` | Perbandingan 2 sisi (pemula-vs-pro, sebelum-vs-sesudah) |
| `checklist-icons` | `ChecklistIcons.jsx` | `{title?, items:[{text, ok:true\|false}]}` | Rangkuman/syarat/checklist |
| `grid-cells` | `GridCells.jsx` | `{rows, cols, filled, label?, dotsPerCell?, fillColor?, emptyColor?}` | Progres N-unit terisi bertahap (grid hari, kartu, studi-kasus) |

`characterId` di `compare-split` opsional — kalau diisi, kolom itu render
**karakter beranimasi** (`CharacterFigure.jsx`: mascot SVG satu-warna, kepala
bulat+mata titik, idle bob + pop masuk, opsional aksesori lewat
`characters[].accessory`) memakai `color`/`accessory` dari `characters[]` by
`id`; kalau kosong, fallback lingkaran polos (cocok utk perbandingan non-
karakter, mis. produk A-vs-B).

## Penanda bab (`ChapterBar`, bukan template per-scene)

`chapters` (lihat bentuk file di atas) dirender **persisten di atas seluruh
video** oleh `ChapterBar.jsx`, BUKAN lewat registry `TEMPLATES` (tidak terikat
1 rentang frame seperti scene biasa). Bab yang mengandung frame saat ini
disorot (warna `palette.highlight` + pop kecil tepat saat bab itu mulai);
bab lain diredupkan. Kosongkan/hilangkan `chapters` kalau video tak perlu
penanda babak.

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
