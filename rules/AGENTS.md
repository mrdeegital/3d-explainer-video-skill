# 3D Educational Explainer Video — Production & Opening Hook Standard

This rule guides AI agents producing vertical 9:16 (`1080x1920`, `30 FPS`) 3D educational explainer videos with **Remotion + React Three Fiber + Three.js** and conversational voice-over.

## 1. Signature Opening Hook (Customizable Brand Identity — First 3 Seconds)

Open Scene 1 immediately with a curiosity-driven 4-beat flow so viewers get hooked within the **first 3 seconds**:

1. **Relatable Curiosity Question (0–3s)**: Start straight into an intriguing, relatable question. Avoid generic greetings (`"Halo guys"`, `"Selamat datang"`) or slow channel intros.
2. **Sense of Wonder**: Highlight a surprising contrast, hidden mechanism, or *"wait, how does that work?"* beat.
3. **Signature Bridge Phrase**: Transition smoothly using your channel's recognizable catchphrase.
   - **Default Indonesian example (customizable)**: **`"Sini, aku jelasin!"`**
   - *To customize for your own channel or language*, simply edit this line (for example: `"Let me show you how it works!"`, `"Yuk kita bedah bareng!"`, or your own signature bridge).
4. **Immediate Topic Entry**: Dive straight into the history, science, or mechanism right after the bridge phrase—zero filler transitions (`"Di video kali ini..."`, `"Oke langsung aja..."`).

### Curiosity Starter Bank (Rotate Across Videos)

Vary the opening question across videos so it sounds spontaneous rather than templated:

- `"Pernah nggak sih kebayang gimana..."`
- `"Pernah kepikiran nggak, gimana..."`
- `"Sebenarnya, gimana sih cara..."`
- `"Kok bisa, ya...?"`
- `"Pernah heran nggak sih, kenapa..."`
- `"Coba bayangin deh, gimana caranya..."`

*(English equivalents if producing in English: `"Ever wondered how..."`, `"Have you ever noticed why..."`, `"How does something this small actually..."`)*

## 2. Conversational Voice-Over & TTS Delivery

- **Tone**: Casual, warm, curious, and documentary-first—like explaining a fascinating discovery to a close friend, not reading a textbook or hard-selling an ad.
- **Per-Beat Synthesis**: Never render an entire chapter as one flat monotone TTS string. Break scripts into natural spoken beats with subtle `rate`/`pitch` nuance and real breathing pauses:
  - Curiosity question + wonder beat: expressive cadence (`rate: +2%` to `+4%`, `pitch: +1Hz` to `+2Hz`).
  - Pre-bridge micro-pause: `220–320ms`.
  - Signature bridge (e.g., `"Sini, aku jelasin!"`): warm, inviting tone (`rate: +1%`, `pitch: +1Hz` to `+2Hz`).
  - Post-bridge breath: `280–380ms`, then launch cleanly into the explanation.
- **Audio Mastering & Ear-Check**: Apply `highpass=f=75` + `loudnorm=I=-16:TP=-1.5:LRA=11` (`48 kHz` stereo), measure exact sentence & chapter durations via `ffprobe`, and listen to generated audio to fix mispronounced technical terms or acronyms before locking the video timeline.

## 3. 3D Craft, Determinism & Zero-Regression Guardrails

- **Research Before Modeling**: Verify real-world history, engineering mechanisms, and physical proportions before authoring geometry or claims. Label conceptual internal diagrams honestly when exact teardowns are schematic.
- **100% Deterministic Rendering**: Derive all 3D motion, camera rigs, and procedural PBR textures (`mulberry32` PRNG) purely from `frame / fps`. Never use `Math.random()`, `setTimeout`, or R3F `useFrame` inside Remotion renders. Always `.dispose()` memoized geometries and `CanvasTexture` instances on unmount.
- **TikTok 9:16 Safe Zone**: Keep headlines below `Y = 250px`, callouts left of `X = 936px` (`right >= 144px`), and captions above `bottom >= 380px` (`Y ≈ 1372–1495px`).
- **Visual QA Gate**: Run `npm run lint` (`eslint src && tsc`), render multi-angle `remotion still` captures, inspect every frame for framing/overlap/clipping/glare, and verify the final MP4 with `ffprobe` + extracted frames.
- **Modular Isolation**: Keep each new video composition inside its own `src/components/<topic>/`, `src/data/<topic>Config.ts`, and `src/compositions/<Topic>Explainer.tsx` namespace without breaking existing compositions.
