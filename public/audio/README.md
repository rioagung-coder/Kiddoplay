# Folder Audio Lokal (MP3) — Kiddo Play Arena Main

Letakkan file MP3 Anda di dalam folder ini agar aplikasi langsung memutarnya secara lokal tanpa memanggil API TTS eksternal. Jika suatu file belum tersedia, aplikasi otomatis memakai suara bawaan browser (`window.speechSynthesis`).

Struktur path default (mengacu pada properti `audioSrc` di database lokal):

- **Huruf (A–Z)**: `public/audio/letters/l-a-id.mp3` (EN: `l-a-en.mp3`)
- **Angka (1–10)**: `public/audio/numbers/n-1-id.mp3` (EN: `n-1-en.mp3`)
- **Warna (14 warna)**: `public/audio/colors/c-red-id.mp3` (EN: `c-red-en.mp3`)
- **Sensory Lab (warna & bentuk)**:
  - Bentuk: `public/audio/shapes/circle.mp3`, `square.mp3`, `triangle.mp3`, `star.mp3`
  - Warna: `public/audio/colors/teal.mp3`, `amber.mp3`, `sun.mp3`, `coral.mp3`, `sky.mp3`
  - Kombinasi opsional: `public/audio/sensory/circle-teal.mp3`, dst.
- **Hewan (58 hewan)**: `public/audio/animals/a-cat-id.mp3` (EN: `a-cat-en.mp3`)
- **Kata ID/EN (58 kata)**: `public/audio/words/w-mama-id.mp3` (EN: `w-mama-en.mp3`)
- **Story & Roleplay Prompts (12 cerita)**: `public/audio/stories/st-01.mp3` s.d. `st-12.mp3`
