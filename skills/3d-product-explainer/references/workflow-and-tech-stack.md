# 3D Educational Explainer Video — Full Production Workflow & Tech Stack

This guide documents the complete 7-stage workflow, verified tech stack, TikTok 9:16 Safe-Zone camera math, procedural 3D standards, and post-render QA gates used to produce deterministic 3D documentary explainer videos with **Remotion + React Three Fiber + Three.js**.

---

## 1. End-to-End 7-Stage Pipeline

```mermaid
flowchart TD
    A["1. Research & Visual Reference Audit"] --> B["2. Documentary Script & Opening Hook"]
    B --> C["3. Conversational TTS Synthesis & Ear-Check"]
    C --> D["4. Procedural 3D Modeling, PBR & Lookdev"]
    D --> E["5. Timeline Lock & TikTok 9:16 HUD"]
    E --> F["6. Lint + Multi-Angle Still QA Loop"]
    F -->|Visual defect found| D
    F -->|All frames SHIP| G["7. Full MP4 Render & Post-Render Audit"]
```

1. **Research & Visual Reference Audit**:
   - Inspect reference photos for proportions (`L × W × H`), panel seams, bevel widths, surface finishes, logos, ports, and accessories.
   - Verify history, physics, anatomy, and component specs via authoritative documentation/teardowns before scripting or modeling.
2. **Documentary Script & Customizable Opening Hook**:
   - Structure 5 educational chapters (*Hook & History → Core Science/Mechanism → Physics/Anatomy Detail → Natural Product Intro & Demo → Balanced Real-World Takeaway*).
   - Open Scene 1 (0–3s) with the 4-beat curiosity hook (see `narrative-and-tts-pipeline.md`).
3. **Audio-First Conversational TTS & Ear-Check**:
   - Generate per-sentence beats (`scripts/generate_vo.py`), trim silence, insert natural breathing pauses, master to `-16 LUFS` (`48 kHz` stereo), listen for mispronunciations, and measure exact durations via `ffprobe`.
4. **Procedural 3D Modeling, PBR & Lookdev**:
   - Sculpt hardware/objects with `BufferGeometry` lofting, beveled `ExtrudeGeometry`, `LatheGeometry`, or `TubeGeometry`, paired with deterministic `mulberry32` PBR textures and offline Poly Haven CC0 studio HDRI lighting.
5. **Timeline Lock & TikTok 9:16 Safe-Zone HUD**:
   - Lock chapter start/end seconds to exact `ffprobe` durations (`+0.65–0.75s` tail pad) and drive 3D-to-2D SVG leader-line callouts via `localToWorld` + `projectWorldToScreen` inside `TikTokSafeZone`.
6. **Lint + Multi-Angle Visual QA Loop**:
   - Run `npm run lint` (`eslint src && tsc`), capture 6–7 key stills (`npx remotion still`), and visually inspect every angle until zero framing/clipping/glare/HUD overlap defects remain.
7. **Full MP4 Render & Post-Render Verification**:
   - Render H.264 (`--crf=18 --concurrency=4`), audit streams with `ffprobe`, and extract 3 frames directly from the final `.mp4` for visual sign-off.

---

## 2. Verified Tech Stack

### Video & 3D Engine (Node.js / TypeScript)

| Layer | Package | Reference Version | Role |
| :--- | :--- | :--- | :--- |
| **Video Engine** | `remotion`, `@remotion/cli`, `@remotion/media` | `4.0.543` | Frame-accurate `30 FPS` timeline, audio compositing, still QA, MP4 export |
| **3D Bridge** | `@remotion/three` | `4.0.543` | Deterministic `<ThreeCanvas>` synchronized with `useCurrentFrame()` |
| **WebGL 3D Core** | `three` | `0.178.0` | Procedural geometry (`Extrude`, `Lathe`, `Tube`, lofted `BufferGeometry`), PBR shaders, camera projection |
| **React 3D Graph** | `@react-three/fiber` | `9.2.0` | Declarative React scene graph |
| **3D Helpers & IBL** | `@react-three/drei` | `10.7.9` | Offline `<Environment>` HDRI image-based lighting & helpers |
| **UI Runtime** | `react`, `react-dom` | `19.3.1` | 2D HUD, SVG leader-line callouts, responsive captions |
| **Quality Tooling** | `typescript`, `eslint`, `@remotion/eslint-config-flat`, `prettier` | TS `5.9.3`, ESLint `10.12.0` | Strict static type checking & linting (`npm run lint`) |

### Audio & Media CLI Pipeline

| Tool | Role |
| :--- | :--- |
| **Python 3.10+ & `uv`** | Isolated TTS script runner (`uv run --with edge-tts python scripts/generate_vo.py`) |
| **`edge-tts`** | Expressive neural TTS with per-phrase `rate` & `pitch` control (e.g., `id-ID-ArdiNeural`, `en-US-AndrewNeural`) |
| **`ffmpeg`** | Silence trim (`silenceremove`), breathing pause padding (`apad`), vocal mastering (`highpass=f=75, loudnorm=I=-16:TP=-1.5:LRA=11`), MP4 frame extraction |
| **`ffprobe`** | Exact per-sentence & per-chapter audio timing plus final MP4 stream verification |

---

## 3. Video Spec & TikTok 9:16 Safe-Zone Frustum Math

- **Resolution**: `1080 × 1920` (Portrait 9:16)
- **Frame Rate**: `30 FPS`
- **Camera FOV**: `38°` (`aspect = 1080 / 1920 = 0.5625`)
- **Output Codec**: H.264 (`--codec=h264 --crf=18`), AAC `48000 Hz`, Stereo, `192 kbps`

### `TikTokSafeZone` Exclusion Margins
- **Top Exclusion**: `>= 250 px` (badges & headlines start at `Y = 254 px`)
- **Right Exclusion**: `>= 144 px` (keeps callouts & text clear of TikTok's right social button rail; max right-edge callout `labelX <= 924 px`)
- **Bottom Exclusion**: `>= 380 px` (captions sit at `Y ≈ 1372–1495 px`; optional telemetry strip at `Y ≈ 1265–1325 px`)
- **Ideal 3D Hero Window**: `Y = 450–1220 px`, `X = 50–960 px`

### Portrait 9:16 Camera Frustum Calibration (`FOV 38°`)
At camera distance `D` from target:
- Visible vertical height: `H = 2 * D * tan(19°) ≈ 0.6887 * D`
- Visible horizontal width: `W = H * 0.5625 ≈ 0.3874 * D`
- Safe half-width (clear of left/right crop): `≈ 0.159 * D`
- **Rule of thumb**: For a product/scene ~`2.0–2.4` units wide, set camera distance `D = 7.2–8.4` with `cameraTarget.y` slightly below the object center so the 3D subject floats comfortably above the telemetry strip and caption card.

---

## 4. Proven 3D Craft Techniques

- **Full Determinism**: Derive all transforms, shader params, and texture noise (`mulberry32`) purely from `frame / fps`. Never call `Math.random()` or R3F `useFrame` inside Remotion renders.
- **WebGL Memory Hygiene**: Every `BufferGeometry` and `CanvasTexture` created inside `useMemo` MUST be `.dispose()`d in a `useEffect` cleanup.
- **Hard-Surface Enclosures**: Prefer hollow `ExtrudeGeometry` (with hole paths), multi-tier bevels, recessed pockets, and parametric lofted `BufferGeometry` over raw primitive stacks.
- **Smooth Organic Surfaces**: Use continuous analytical SDF heightfields + Newton iso-contour perimeter projection to avoid stair-step silhouettes, paired with surface height + normal samplers so attached decals/patches sit flush without clipping.
- **Folded Textiles / Cloth**: Apply **tri-planar UV projection** selected from computed vertex normals (`|ny|`, `|nz|`, `|nx|`) after `computeVertexNormals()` to prevent side-edge texture stretching.
- **Dynamic Callout Tracking (`localToWorld`)**: Transform local feature anchors through the object's Euler XYZ rotation and translation before projecting to 2D via `THREE.PerspectiveCamera.project()`.

---

## 5. Modular Folder Architecture (Zero-Regression)

Isolate each video topic into its own namespace and register it in `src/Root.tsx` without touching earlier compositions:

```text
starter/
├── public/
│   ├── hdri/studio_small_03_1k.hdr       # Shared offline Poly Haven CC0 studio HDRI
│   └── audio/<topic>/                    # Mastered VO tracks (vo-01..vo-05.mp3)
├── src/
│   ├── Root.tsx                          # Registers each <Composition>
│   ├── data/
│   │   ├── mathUtils.ts                  # clamp, lerp, smoothstep, localToWorld, projectWorldToScreen
│   │   └── <topic>Config.ts              # 9:16 config, palette, timeline segments, highlight regex
│   ├── components/
│   │   ├── TikTokSafeZone.tsx            # Shared safe-zone container
│   │   ├── ExplainerHUD9x16.tsx          # Shared HUD + SVG leader-line callouts + captions
│   │   ├── pbrTextures.ts                # Deterministic Mulberry32 PBR texture builders
│   │   └── <topic>/                      # Topic-specific 3D assemblies & textures
│   └── compositions/
│       └── <Topic>Explainer.tsx          # Master <ThreeCanvas> + <Sequence> timeline
└── out/<topic>-explainer.mp4             # Final rendered MP4
```

---

## 6. QA, Render & Post-Render Verification Commands

### Windows PowerShell 5.1

```powershell
# 1. Lint & Typecheck
npm run lint
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# 2. Multi-Angle Visual QA Stills
npx remotion still Demo3DExplainer "qa/s01_hero.png" --frame=45
npx remotion still Demo3DExplainer "qa/s02_cutaway.png" --frame=195

# 3. Full Production MP4 Render
$outFile = "out/demo-3d-explainer.mp4"
if (Test-Path $outFile) { Remove-Item -Force $outFile }
npx remotion render Demo3DExplainer $outFile --codec=h264 --crf=18 --concurrency=4

# 4. Stream Verification & Direct MP4 Frame Extraction
ffprobe -v error -show_entries format=duration,size,bit_rate `
  -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels `
  -of default=noprint_wrappers=1 $outFile
ffmpeg -y -v error -ss 1.5 -i $outFile -frames:v 1 qa/mp4_check1.png
ffmpeg -y -v error -ss 6.5 -i $outFile -frames:v 1 qa/mp4_check2.png
```

### macOS / Linux (Bash / Zsh)

```bash
# 1. Lint & Typecheck
npm run lint

# 2. Multi-Angle Visual QA Stills
npx remotion still Demo3DExplainer "qa/s01_hero.png" --frame=45
npx remotion still Demo3DExplainer "qa/s02_cutaway.png" --frame=195

# 3. Full Production MP4 Render
rm -f out/demo-3d-explainer.mp4
npx remotion render Demo3DExplainer out/demo-3d-explainer.mp4 --codec=h264 --crf=18 --concurrency=4

# 4. Stream Verification & Direct MP4 Frame Extraction
ffprobe -v error -show_entries format=duration,size,bit_rate \
  -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels \
  -of default=noprint_wrappers=1 out/demo-3d-explainer.mp4
ffmpeg -y -v error -ss 1.5 -i out/demo-3d-explainer.mp4 -frames:v 1 qa/mp4_check1.png
ffmpeg -y -v error -ss 6.5 -i out/demo-3d-explainer.mp4 -frames:v 1 qa/mp4_check2.png
```
