# External 3D Resources, Tooling & License Directory

Verified open-source libraries, CC0 asset sources, and engineering references compatible with deterministic offline Remotion + React Three Fiber rendering.

## 1. CC0 / Open-Source 3D Libraries & Assets

| Resource | License | Best Used For | Remotion + R3F Notes |
|---|---|---|---|
| **Poly Haven (`polyhaven.com/hdris`, `/textures`)** | **CC0 (Public Domain)** | Studio softbox `.hdr` environments (`studio_small_03_1k.hdr`, `studio_small_08_1k.hdr`), PBR texture sets | Cache `1K .hdr` (~1.5 MB) locally in `public/hdri/` and load via `staticFile()` for 100% offline deterministic renders. |
| **ambientCG (`ambientcg.com`)** | **CC0 (Public Domain)** | Seamless 1K/2K PBR maps (brushed metal, anodized aluminum, rubber, fabric, wood, ceramic) | Convert/compress textures when embedding inside external `.glb` models. |
| **Khronos `glTF-Sample-Assets`** | MIT / CC-BY / Apache | Reference PBR test scenes (clearcoat, transmission, anisotropy, sheen) | Validate lighting and material calibration against reference spheres. |
| **`@react-three/drei`** | MIT | `Environment`, `Lightformer`, `RoundedBox`, `Edges`, `PerspectiveCamera`, `useGLTF` | Pre-installed in `starter/` (`^10.7.9` for React 19 + R3F 9). |
| **`three-bvh-csg` / `three-mesh-bvh`** | MIT | Procedural boolean cutouts (recessed pockets, vent grilles, cavities) | Compute CSG once in `useMemo` and dispose temporary meshes in `useEffect`. |
| **`gltf-transform` (`@gltf-transform/cli`)** | MIT | Optimize external `.glb` assets (`prune`, `dedup`, Draco/Meshopt, WebP) | Keep bundle sizes lean when combining procedural rigs with static external props. |

## 2. Authoritative Engineering Reference Portals

Research real mechanisms before authoring cutaways:
- **Sensors & Optics**: Manufacturer product briefs (e.g., PixArt optical sensors, MEMS gyroscopes, PPG photodiode arrays).
- **RF & Wireless Protocols**: Nordic Semiconductor whitepapers, Bluetooth SIG Core Spec, USB-IF mechanical/PD specs.
- **Hardware Teardowns**: iFixit teardown guides, AllAboutCircuits, datasheets for micro-switches, BLDC motors, rotary encoders, GaN power stages, and induction coils.
- **Everyday Physics**: Peer-reviewed / textbook diagrams for thermodynamics (vacuum insulation, vapor-compression refrigeration), acoustics (dynamic/balanced armature drivers), capillary wicking, and fluid dynamics.

## 3. Recommended Companion AI Agent Skills

This skill pairs naturally with:
- **Remotion official skills** (`remotion-best-practices`) for `<ThreeCanvas>`, captions, and CLI rendering nuances.
- **Three.js / R3F skills** (`threejs-materials`, `threejs-lighting`, `threejs-geometry`, `r3f-best-practices`) for advanced shader or geometry work.
- **Natural Voice** (`natural-voice`) for refining human-sounding conversational scripts.
