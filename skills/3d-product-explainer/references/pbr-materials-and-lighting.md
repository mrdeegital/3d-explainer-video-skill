# PBR Material Reference, Procedural Maps & Anti-Glare Studio HDRI

Verified physically based rendering presets calibrated for **Three.js + React Three Fiber + Remotion** (`WebGLRenderer` with `THREE.ACESFilmicToneMapping`).

## 1. Material Calibration Table

| Material Surface | Base Color (`color`) | `metalness` | `roughness` | `MeshPhysicalMaterial` Extras | Texture Maps (`CanvasTexture`) |
|---|---|---|---|---|---|
| **Molded Matte / Satin ABS Plastic (Dark)** | `#222730` .. `#2c323d` *(avoid pure `#000000`)* | `0.0` | `0.42` .. `0.55` | `clearcoat: 0.22..0.38`, `clearcoatRoughness: 0.32` | Seeded EDM micro-grain `roughnessMap` + fine `bumpMap` (`bumpScale: 0.0025`) |
| **Molded Satin Plastic (White / Pearl)** | `#f1f5f9` *(avoid clipped `#ffffff`)* | `0.0` | `0.38` .. `0.48` | `clearcoat: 0.25`, `clearcoatRoughness: 0.28` | Subtle fine mold grain `roughnessMap` |
| **Glossy Piano-Black Polymer (Trim / Cap)** | `#14181f` | `0.0` | `0.14` .. `0.20` | `clearcoat: 0.85`, `clearcoatRoughness: 0.12` | Clean hairline edge highlight |
| **Brushed Aluminum / Stainless Steel** | `#dce3ec` .. `#e6ebf2` | `1.0` | `0.22` .. `0.34` | `anisotropy: 0.72`, `anisotropyRotation: Math.PI / 2` | Seeded linear streak `roughnessMap` + directional `bumpMap` |
| **Gold Contact Pins** | `#f5ce54` | `0.95` | `0.22` | `envMapIntensity: 1.25` | Slight brushed linear streak map |
| **Etched Copper Coil / Antenna** | `#c86d28` | `0.92` | `0.24` | `envMapIntensity: 1.20` | Crisp copper specular contrast over dark FR4 |
| **FR4 PCB Solder Mask** | `#0f5e46` or `#113b2d` | `0.12` | `0.36` | `clearcoat: 0.28`, `clearcoatRoughness: 0.30` | Silkscreen + copper trace routing `map` (`SRGBColorSpace`) |
| **Clear Polycarbonate Lens / Prism** | `#e0f2fe` | `0.0` | `0.06` | `transmission: 0.78`, `ior: 1.49`, `thickness: 0.12` | None (`roughness: 0.05..0.08`) |
| **Woven Fabric / Acoustic Mesh / Microfiber** | Brand tint | `0.0` | `0.78` .. `0.92` | `sheen: 0.35..0.55`, `sheenRoughness: 0.75` | Tri-planar UV woven roughness + bump map |
| **LED Diffuser Light-Pipe** | Accent (`#0284c7` / `#f97316`) | `0.0` | `0.22` | `emissive` = Accent, `emissiveIntensity: 1.3..1.7` | Frosted translucent acrylic feel |

## 2. Preventing Top-Surface HDRI Glare

Overhead softboxes in studio HDRI maps can wash out flat horizontal surfaces (e.g., Mini PC top lids, screens, embossed labels, or silicon dies). For flat upward-facing surfaces with readable text/logos, constrain:
- `roughness: 0.72–0.78`
- `metalness: 0.0–0.15`
- `envMapIntensity: 0.04–0.12`

## 3. Deterministic Procedural Texture Rules

- **Zero `Math.random()`**: Always use a seeded PRNG (`createSeededRng` / Mulberry32) so parallel Remotion Chromium render workers produce bit-identical pixels on every frame.
- **Color Space Hygiene**:
  - Color maps (`map`, `emissiveMap`) → `texture.colorSpace = THREE.SRGBColorSpace`.
  - Data maps (`roughnessMap`, `metalnessMap`, `bumpMap`, `normalMap`, `aoMap`) → leave default linear `THREE.NoColorSpace`.
- **Dispose Safely**: Return `() => { tex.dispose(); }` from `useEffect` for every `CanvasTexture` and `BufferGeometry` allocated inside `useMemo`.

## 4. Offline Studio HDRI + 3-Point Lighting Recipe

Load the locally cached **Poly Haven CC0** HDRI (`staticFile("hdri/studio_small_03_1k.hdr")`) with controlled 3-point lights so dark polymers and bright metals both read cleanly against light editorial studio backdrops:

```tsx
<ThreeCanvas
  width={width}
  height={height}
  gl={{
    antialias: true,
    toneMapping: THREE.ACESFilmicToneMapping,
    toneMappingExposure: 1.02,
  }}
>
  <ambientLight intensity={0.38} color="#ffffff" />
  <hemisphereLight args={["#ffffff", "#cbd5e1", 0.38]} />
  <directionalLight
    position={[5, 8, 7]}
    intensity={1.08}
    color="#ffffff"
    castShadow
    shadow-mapSize={[1024, 1024]}
  />
  <directionalLight position={[-5, 3, 5]} intensity={0.46} color="#dbeafe" />
  <directionalLight position={[0, 1.4, -6]} intensity={0.42} color="#f8fafc" />

  <Environment
    files={staticFile("hdri/studio_small_03_1k.hdr")}
    resolution={256}
    frames={1}
    environmentIntensity={0.45}
  />
</ThreeCanvas>
```

> **Important**: Do **not** pass `linear` on `<ThreeCanvas>` when pairing `THREE.ACESFilmicToneMapping` with `.hdr` environments, as `linear` bypasses tone mapping and washes out specular highlights.
