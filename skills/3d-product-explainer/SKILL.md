---
name: 3d-product-explainer
description: End-to-end 9:16 vertical 3D educational explainer production skill for Remotion, React Three Fiber, and Three.js. Covers teardown-verified research, documentary storytelling with a customizable 4-beat opening hook, conversational edge-tts voice-over mastering, procedural 3D lofting and deterministic PBR textures, offline Poly Haven CC0 studio HDRI lighting, TikTok 9:16 Safe-Zone HUD with 3D-to-2D leader-line callouts, and multi-angle visual QA gates. Use whenever creating, designing, animating, or auditing a 3D product cutaway, hardware mechanism explainer, or vertical educational 3D video.
---

# 3D Product Explainer Studio

Complete production playbook for creating **9:16 vertical (`1080×1920`, `30 FPS`) 3D educational explainer videos** in **Remotion + React Three Fiber + Drei + Three.js**, paired with natural conversational voice-over (`edge-tts` + `ffmpeg`).

## Reference Modules (Read On Demand)

- **7-Stage Workflow, Tech Stack, Camera Math & QA Commands**: [references/workflow-and-tech-stack.md](./references/workflow-and-tech-stack.md)
- **PBR Material Presets, Procedural Maps & Anti-Glare Studio HDRI**: [references/pbr-materials-and-lighting.md](./references/pbr-materials-and-lighting.md)
- **Documentary Narrative, Customizable Opening Hook & TTS Pipeline**: [references/narrative-and-tts-pipeline.md](./references/narrative-and-tts-pipeline.md)
- **Reusable Research Checklist, Prompt Briefs & Cutaway Patterns**: [references/prompt-templates.md](./references/prompt-templates.md)
- **CC0 / Open-Source 3D Libraries & Reference Directory**: [references/external-resources.md](./references/external-resources.md)
- **Deterministic Seeded PBR Texture Helpers**: [assets/pbrTextures.ts](./assets/pbrTextures.ts)

## End-to-End 7-Stage Pipeline

1. **Research & Visual Reference Audit**:
   - Inspect reference photos for true proportions (`L × W × H`), silhouette curves, panel seams, surface finishes, labels, ports, and packaging.
   - Verify history, physics, anatomy, and component specs from authoritative external sources before writing script or geometry. Never invent specifications or exaggerate claims.
2. **Documentary Script & Customizable Opening Hook**:
   - Structure narration as a 5-chapter documentary (*Hook & History → Core Science/Mechanism → Detailed Physics/Anatomy → Real-World Product Demo → Balanced Context & Takeaway*), educating first rather than hard-selling.
   - Open Scene 1 (0–3s) with a 4-beat curiosity hook: *Relatable Question → Wonder Beat → Signature Bridge* (default customizable example: **`"Sini, aku jelasin!"`**) *→ Immediate Topic Entry*.
3. **Audio-First Conversational TTS & Ear-Check**:
   - Synthesize per-sentence/per-beat speech (see `scripts/generate_vo.py`) with expressive `rate`/`pitch` nuances and natural breathing pauses (`220–380ms`), trim silence (`silenceremove`), pad pauses (`apad`), and master with `highpass=f=75, loudnorm=I=-16:TP=-1.5:LRA=11` (`48 kHz` stereo).
   - Listen to every track to fix phonetic pronunciation of acronyms/loanwords, then lock chapter durations and subtitle `startRatio` cues from exact `ffprobe` timings (`+0.65–0.75s` tail pad).
4. **Procedural 3D Modeling, PBR & Lookdev**:
   - Sculpt housings via continuous parametric lofting (`BufferGeometry`), beveled `ExtrudeGeometry`, `LatheGeometry`, or `TubeGeometry`—never stack raw primitives.
   - Carve recessed wells, add realistic bevels, use tri-planar UVs for folded textiles, and use continuous SDF/heightfield surfaces for smooth organic anatomy.
   - Apply seeded deterministic `CanvasTexture` PBR maps (`mulberry32` PRNG—zero `Math.random()`), accurate metalness (`1.0` raw metals vs `0.0` dielectrics), and `useEffect` cleanup `.dispose()` on every memoized geometry and texture.
   - Light with offline **Poly Haven CC0 HDRI** (`staticFile("hdri/studio_small_03_1k.hdr")`) + 3-point studio lighting and `THREE.ACESFilmicToneMapping`.
   - Whenever toggling `transparent` / `depthWrite` for cutaway transitions in R3F, assign a distinct React `key` (e.g., `key={isCutaway ? "cut" : "solid"}`) so Three.js recompiles shader state cleanly across Remotion worker threads.
5. **Timeline Lock & TikTok 9:16 Safe-Zone HUD**:
   - Enforce `TikTokSafeZone` (`top >= 250px`, `right >= 144px`, `bottom >= 380px`, hero 3D framing centered around `Y = 450–1220px`, `FOV 38°`).
   - Track rotating/moving 3D parts accurately using `localToWorld` + deterministic `THREE.PerspectiveCamera.project()` SVG leader-line callouts.
   - Drive 100% of animations from `useCurrentFrame() / fps`—never `useFrame`, `setTimeout`, or `Math.random()`.
6. **Lint + Multi-Angle Visual QA Loop**:
   - Run `npm run lint` (`eslint src && tsc`), render 6–7 key frames across all chapters via `npx remotion still`, and visually inspect every still for framing, UV stretching, clipping, glare, and HUD overlap. Fix all defects until every angle passes.
7. **Production MP4 Render & Post-Render Audit**:
   - Encode with `npx remotion render <CompositionId> out/<slug>.mp4 --codec=h264 --crf=18 --concurrency=4`.
   - Verify stream integrity (`h264`, `1080×1920`, `30fps`, `aac 48kHz stereo`) via `ffprobe` and extract 3 frames directly from the encoded `.mp4` for final visual sign-off.
