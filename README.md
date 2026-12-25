# 3D Product Explainer Studio — AI Agent Skill & Remotion 9:16 Starter Kit

Paket **AI Agent Skill / Plugin + Starter Template Remotion & React Three Fiber** untuk memproduksi video **3D educational explainer vertikal 9:16** (`1080×1920`, `30 FPS`) secara deterministik, rapi, dan siap unggah ke TikTok / Reels / YouTube Shorts.

> *An open-source AI agent skill & clean Remotion + React Three Fiber starter template for creating deterministic 9:16 vertical 3D cutaway educational explainer videos with procedural PBR materials, offline CC0 studio HDRI lighting, and natural conversational voice-over.*

---

## Fitur Utama

- **AI Agent Skill & Plugin Siap Pakai** (`plugin.json`, `skills/3d-product-explainer/SKILL.md`, `rules/AGENTS.md`, + 5 modul referensi mendalam) — kompatibel dengan **Antigravity**, **Claude Code**, **Cursor**, **Codex**, maupun disalin sebagai system prompt ke AI lain.
- **Alur Produksi 7 Tahap End-to-End**: Riset teknis & referensi visual → Naskah dokumenter 5 bab → Sintesis & mastering VO natural → Pemodelan 3D prosedural + PBR → Penguncian timeline & HUD 9:16 → Multi-angle still QA → Render MP4 H.264 & verifikasi `ffprobe`.
- **Customizable 4-Beat Signature Opening Hook**: Dilengkapi pola hook 3 detik pertama yang memancing rasa penasaran (*Pertanyaan → Rasa Takjub → Jembatan Khas → Langsung Masuk Topik*) dengan contoh default **`"Sini, aku jelasin!"`** yang sangat mudah diganti sesuai identitas channel atau bahasa kamu.
- **Starter Template Bersih (`starter/`)**:
  - `Remotion 4` + `React Three Fiber 9` + `Drei 10` + `Three.js 0.178` + `TypeScript 5` + `ESLint`.
  - Komposisi demo siap jalan (`Demo3DExplainer`) dengan model cutaway 3D prosedural, tekstur PBR deterministik (`mulberry32`), dan `.dispose()` WebGL otomatis.
  - Offline **Poly Haven CC0 Studio HDRI** (`studio_small_03_1k.hdr`) untuk render 100% deterministik tanpa ketergantungan CDN.
  - `TikTokSafeZone.tsx` (`top >= 250px`, `right >= 144px`, `bottom >= 380px`) & `ExplainerHUD9x16.tsx` dengan SVG callout leader-line dinamis (`localToWorld` → `projectWorldToScreen`).
- **Pipeline Voice-Over Conversational (`scripts/generate_vo.py`)**: Sintesis suara per kalimat/beat via `edge-tts`, trim hening & jeda napas alami via `ffmpeg`, mastering `-16 LUFS` (`48 kHz` stereo), serta ekspor otomatis `timings.json` (`startRatio` subtitle cue presisi dari `ffprobe`).

---

## Struktur Repositori

```text
3d-explainer-video-skill/
├── README.md                                  # Dokumentasi ini
├── LICENSE                                    # MIT License + kredit aset pihak ketiga
├── plugin.json                                # Manifest plugin Antigravity
├── assets/
│   └── logo.svg                               # Ikon plugin (128x128 SVG)
├── rules/
│   └── AGENTS.md                              # Aturan produksi & Signature Opening Hook (dapat dikustomisasi)
├── skills/
│   └── 3d-product-explainer/
│       ├── SKILL.md                           # Instruksi utama skill AI agent
│       ├── assets/
│       │   └── pbrTextures.ts                 # Helper tekstur PBR deterministik (Mulberry32)
│       └── references/
│           ├── workflow-and-tech-stack.md     # 7 tahap produksi, frustum kamera 9:16 & perintah QA
│           ├── pbr-materials-and-lighting.md  # Kalibrasi material PBR & anti-glare studio HDRI
│           ├── narrative-and-tts-pipeline.md  # Struktur dokumenter 5 bab, opening hook & TTS
│           ├── prompt-templates.md            # Template riset teardown, brief AI & pola shader cutaway
│           └── external-resources.md          # Direktori aset CC0 & referensi teknis
├── scripts/
│   └── generate_vo.py                         # Generator VO natural (edge-tts + ffmpeg + ffprobe)
└── starter/                                   # Starter project Remotion + R3F 9:16 yang siap jalan
    ├── package.json
    ├── public/hdri/studio_small_03_1k.hdr     # Offline Poly Haven CC0 studio HDRI
    └── src/
        ├── Root.tsx
        ├── data/{mathUtils,demoConfig}.ts
        ├── components/{TikTokSafeZone,ExplainerHUD9x16,pbrTextures,DemoHardware3D}.tsx
        └── compositions/Demo3DExplainer.tsx
```

---

## Cara Install Skill untuk AI Agent

### 1. Google Antigravity (Plugin Langsung)
Salin atau clone folder repositori ini langsung ke direktori plugin Antigravity:

- **Windows (PowerShell)**:
  ```powershell
  git clone https://github.com/<username>/<repo>.git "$env:USERPROFILE\.gemini\config\plugins\3d-product-explainer"
  ```
- **macOS / Linux**:
  ```bash
  git clone https://github.com/<username>/<repo>.git ~/.gemini/config/plugins/3d-product-explainer
  ```
Antigravity akan otomatis mendeteksi `plugin.json`, `skills/3d-product-explainer/SKILL.md`, dan `rules/AGENTS.md`.

### 2. Claude Code / Cursor / Codex / AI Agent Lain
- Salin folder `skills/3d-product-explainer/` ke direktori skill proyek atau global agent kamu (misalnya `.claude/skills/`, `.agents/skills/`, atau `.cursor/rules/`).
- Salin `rules/AGENTS.md` ke root proyek video kamu (`AGENTS.md`) agar standar produksi & opening hook selalu aktif.
- Atau salin **Template B** di [skills/3d-product-explainer/references/prompt-templates.md](./skills/3d-product-explainer/references/prompt-templates.md) sebagai prompt/konteks ke AI apa pun.

---

## Quick Start Starter Template (`starter/`)

Prasyarat: **Node.js 20.19+ / 22.13+ / 24+**, **FFmpeg & FFprobe**, dan opsional **Python 3.10+ / `uv`** untuk generator TTS.

```bash
cd starter
npm install

# 1. Cek TypeScript & ESLint
npm run lint

# 2. Jalankan Remotion Studio (preview interaktif di browser)
npm run dev

# 3. Render still QA multi-sudut
npm run still:hero
npm run still:cutaway

# 4. Render video demo MP4 (1080x1920, 30 FPS, H.264 CRF 18)
npm run render:demo
```

---

## Menghasilkan Voice-Over Natural (`scripts/generate_vo.py`)

Skrip ini memakai `edge-tts` + `ffmpeg` + `ffprobe` untuk menyintesis suara per kalimat dengan jeda napas alami dan mastering `-16 LUFS`:

```bash
# Menggunakan uv (tanpa perlu install manual ke environment global)
uv run --with edge-tts python scripts/generate_vo.py --out starter/public/audio/demo

# Atau dengan Python venv biasa:
# pip install edge-tts
# python scripts/generate_vo.py --out starter/public/audio/demo
```

Outputnya berupa file `.mp3` (`48 kHz` stereo) beserta `timings.json` berisi durasi presisi tiap bab dan `startRatio` setiap subtitle cue yang bisa langsung dipakai di `src/data/<topic>Config.ts`.

---

## Kustomisasi Signature Opening Hook

Secara default, skill ini menyertakan contoh pola opening hook 4-beat berbahasa Indonesia dengan jembatan **`"Sini, aku jelasin!"`**. Untuk menggantinya dengan identitas channel atau bahasa kamu sendiri, cukup ubah di 3 tempat:

1. `rules/AGENTS.md` — ganti frasa jembatan default di bagian *Signature Bridge Phrase*.
2. `starter/src/data/demoConfig.ts` — sesuaikan regex `DEMO_HIGHLIGHT_TERMS` dan teks contoh.
3. `scripts/generate_vo.py` — sesuaikan `voice` (mis. `id-ID-GadisNeural`, `en-US-AndrewNeural`) dan `beats` pada naskah kamu.

---

## Lisensi & Kredit

- Kode skill, dokumentasi, skrip, dan komponen starter berlisensi **MIT** (lihat [LICENSE](./LICENSE)).
- Struktur starter Remotion + React Three Fiber diadaptasi dari template MIT [remotion-template-three](https://github.com/remotion-dev/remotion-template-three) (catatan: penggunaan Remotion pada perusahaan tertentu tunduk pada [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)).
- Environment HDRI offline `starter/public/hdri/studio_small_03_1k.hdr` berasal dari [Poly Haven](https://polyhaven.com) dengan lisensi **CC0 1.0 Public Domain**.
