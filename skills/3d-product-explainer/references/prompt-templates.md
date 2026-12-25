# Reusable 3D Explainer Prompt & Research Templates

Copy and adapt these standardized templates when kicking off a new 3D educational explainer project.

---

## Template A: Pre-Modeling Teardown Research Checklist

Complete before writing 3D geometry:
1. **External Shell Form Factor**: Measure `L × W × H` ratio, silhouette taper, chamfer/bevel radii, split parting lines, recessed pockets, and surface finish separation.
2. **Functional Subsystems (Cutaway / Exploded View)**:
   - Structural shell, fasteners, gaskets, or wear pads
   - Main PCB, copper trace routing, RF antenna keep-out zone, crystal oscillator
   - Sensing / actuation element (optical lens/prism, voice coil/diaphragm, piston/crankshaft, heating coil, rotary encoder)
   - Energy storage & power delivery (battery cell, USB-C/DC port, gold contacts)
   - Physical flow / signal visualization (airflow particles, heat vectors, acoustic waves, RF packets)
3. **Fact Verification**: Confirm quantitative specs against manufacturer datasheets or authoritative engineering references. Clearly mark conceptual cutaways as schematic illustrations.

---

## Template B: Ready-to-Use AI Brief (Copy & Share)

```markdown
Create a deterministic 9:16 portrait (1080×1920, 30 FPS, FOV 38°) 3D educational explainer video for [TOPIC] using Remotion + React Three Fiber + Three.js.

Production Standards:
1. Research & Visual Accuracy:
   - Verify the topic's history and real engineering/scientific mechanism before scripting or modeling.
   - Match the 3D exterior silhouette, proportions, materials, and details closely to any attached reference images.

2. Documentary Narrative & Customizable Opening Hook:
   - Structure 5 educational chapters: Hook & History → Core Science/Mechanism → Detailed Physics/Anatomy → Real-World Product Demo → Practical Everyday Context.
   - Open Scene 1 (0–3s) without greetings using the 4-beat curiosity flow: Relatable Question → Wonder Beat → Signature Bridge (default example: "Sini, aku jelasin!" — customize to your channel) → Immediate Topic Entry.
   - Keep claims factual and balanced; avoid hard-selling or unverified clinical claims.

3. Natural Conversational Audio:
   - Synthesize per-sentence beats with `scripts/generate_vo.py` (`edge-tts` + `ffmpeg` silence trim, breathing pauses, `highpass=f=75, loudnorm=I=-16:TP=-1.5:LRA=11`, 48 kHz stereo).
   - Audit pronunciation by ear and lock chapter timelines + subtitle `startRatio` cues from exact `ffprobe` durations (+0.65–0.75s tail margin).

4. Procedural 3D Craft, PBR & TikTok Safe Zone:
   - Derive all animations and seeded `mulberry32` PBR `CanvasTexture` maps deterministically from `frame / fps` (zero `Math.random()` / `useFrame`), and `.dispose()` geometries and textures on unmount.
   - Use offline Poly Haven CC0 studio HDRI (`public/hdri/studio_small_03_1k.hdr`) + 3-point lighting + `THREE.ACESFilmicToneMapping`.
   - Bind a distinct React `key` whenever toggling `transparent`/`depthWrite` for cutaway transitions.
   - Enforce `TikTokSafeZone` (`top >= 250px`, `right >= 144px`, `bottom >= 380px`) and project dynamic 3D callouts with `localToWorld` + `projectWorldToScreen`.

5. Visual QA Gate & Final Verification:
   - Run `npm run lint` (`eslint src && tsc`), render 6–7 multi-angle QA stills (`npx remotion still`), inspect every still until defect-free, render H.264 (`--crf=18 --concurrency=4`), and verify streams with `ffprobe` + extracted MP4 frames.
```

---

## Template C: R3F Cutaway Material Shader-Key Pattern

Whenever an outer shell transitions smoothly between opaque exterior and semi-transparent cutaway inside Remotion worker renders, bind a distinct `key` so Three.js recompiles transparency/depth state reliably:

```tsx
const isCutaway = explodeProgress > 0.02;
const opacity = isCutaway ? Math.max(0.24, 1 - explodeProgress * 0.74) : 1;

<meshPhysicalMaterial
  key={isCutaway ? "shell-cut" : "shell-solid"}
  color={isCutaway ? "#64748b" : "#222730"}
  roughness={0.42}
  clearcoat={0.28}
  transparent={isCutaway}
  opacity={opacity}
  depthWrite={!isCutaway}
/>
```
