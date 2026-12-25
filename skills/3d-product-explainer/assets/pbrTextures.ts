import * as THREE from "three";

/**
 * Deterministic Mulberry32 PRNG — guarantees identical textures across Remotion
 * multi-worker Chromium frames without non-deterministic Math.random() flicker.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a subtle seeded EDM molded ABS plastic roughness + micro-grain texture
 * (keep Linear color space; pair with MeshPhysicalMaterial metalness=0, roughness~0.42).
 */
export function createMoldedABSRoughnessMap(
  seed = 1337,
  size = 256,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const rand = createSeededRng(seed);

  for (let i = 0; i < img.data.length; i += 4) {
    const grain = 192 + Math.round((rand() - 0.5) * 34);
    img.data[i] = grain;
    img.data[i + 1] = grain;
    img.data[i + 2] = grain;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a deterministic linear brushed-metal roughness texture (pair with metalness=1,
 * anisotropy~0.7 on aluminum, stainless steel, or connector shields).
 */
export function createBrushedMetalRoughnessMap(
  seed = 4242,
  size = 256,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = createSeededRng(seed);

  ctx.fillStyle = "#565656";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const y = Math.floor(rand() * size);
    const alpha = 0.04 + rand() * 0.08;
    const tone = rand() > 0.5 ? 255 : 20;
    ctx.fillStyle = `rgba(${tone}, ${tone}, ${tone}, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a deterministic FR4 PCB solder-mask albedo map with copper trace lines
 * and silkscreen accents (`SRGBColorSpace`).
 */
export function createPCBAlbedoMap(
  seed = 9001,
  size = 512,
  maskColor = "#0f5e46",
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = createSeededRng(seed);

  ctx.fillStyle = maskColor;
  ctx.fillRect(0, 0, size, size);

  // Subtle woven fiberglass grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Deterministic copper traces under solder mask
  ctx.strokeStyle = "rgba(52, 211, 153, 0.34)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 28; i++) {
    const x1 = Math.floor(rand() * 14 + 1) * 32;
    const y1 = Math.floor(rand() * 14 + 1) * 32;
    const x2 = x1 + (rand() > 0.5 ? 96 : -96);
    const y2 = y1 + (rand() > 0.5 ? 64 : -64);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Gold plated via pads
    ctx.fillStyle = "#e6c25b";
    ctx.beginPath();
    ctx.arc(x1, y1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b241b";
    ctx.beginPath();
    ctx.arc(x1, y1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silkscreen border + reference markings
  ctx.strokeStyle = "rgba(248, 250, 252, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, size - 28, size - 28);
  ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
  ctx.font = "bold 18px monospace";
  ctx.fillText("REV 1.0  CTRL-MCU", 28, 42);
  ctx.fillText("U1  3.3V  GND", 28, size - 26);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
