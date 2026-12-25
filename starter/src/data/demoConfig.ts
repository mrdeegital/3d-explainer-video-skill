import { clamp, lerp, lerpVec3, smoothstep, Vec3 } from "./mathUtils";

export const DEMO_VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  fov: 38,
  durationSec: 10,
  durationInFrames: 300,
} as const;

export const TIKTOK_SAFE_ZONE = {
  topMarginPx: 250,
  bottomMarginPx: 380,
  leftPaddingPx: 48,
  rightMarginPx: 144,
  captionTopPx: 1372,
  maxCaptionLines: 2,
} as const;

export const DEMO_PALETTE = {
  bgTop: "#FDFBF5",
  bgMid: "#F5ECD9",
  bgBot: "#E8D5B4",
  textDark: "#1C1917",
  textMuted: "#57534E",
  accentCyan: "#0284C7",
  accentCopper: "#B45309",
  accentEmerald: "#059669",
} as const;

/**
 * Highlight regex for captions.
 * Customize "Sini, aku jelasin!" to match your own channel's signature bridge phrase!
 */
export const DEMO_HIGHLIGHT_TERMS =
  /(Sini, aku jelasin!|papan sirkuit|PCB|kumparan tembaga|modul sensor|medan elektromagnetik|papan kontrol)/gi;

export interface SubtitleCue {
  readonly startRatio: number;
  readonly text: string;
}

export interface DemoSegmentConfig {
  readonly id: "hook" | "cutaway";
  readonly startSec: number;
  readonly endSec: number;
  readonly badge: string;
  readonly onScreenTitle: string;
  readonly voText: string;
  readonly accentColor: string;
  /** Optional relative path inside public/, e.g. "audio/demo/vo-01-hook.mp3" */
  readonly audioFile?: string;
  readonly subtitleCues: readonly SubtitleCue[];
}

export const DEMO_SEGMENTS: readonly DemoSegmentConfig[] = [
  {
    id: "hook",
    startSec: 0,
    endSec: 4.5,
    badge: "01 / 02  •  SIGNATURE OPENING HOOK",
    onScreenTitle: "BENDA SEKECIL INI KOK BISA KERJA SEPRESISI ITU?",
    voText:
      "Pernah nggak sih kebayang, gimana benda sekecil ini bisa bekerja sepresisi itu? Sini, aku jelasin!",
    accentColor: DEMO_PALETTE.accentCyan,
    subtitleCues: [
      {
        startRatio: 0.0,
        text: "Pernah nggak sih kebayang, gimana benda sekecil ini bisa bekerja sepresisi itu?",
      },
      {
        startRatio: 0.56,
        text: "Sini, aku jelasin! Di balik casing ringkasnya ada modul sensor & PCB presisi.",
      },
    ],
  },
  {
    id: "cutaway",
    startSec: 4.5,
    endSec: 10.0,
    badge: "02 / 02  •  SCHEMATIC 3D CUTAWAY",
    onScreenTitle: "KUMPARAN TEMBAGA → INTI SENSOR → PAPAN KONTROL",
    voText:
      "Saat arus mengalir lewat kumparan tembaga, medan elektromagnetik mengaktifkan modul sensor yang dipantau papan kontrol.",
    accentColor: DEMO_PALETTE.accentCopper,
    subtitleCues: [
      {
        startRatio: 0.0,
        text: "Saat arus listrik mengalir lewat kumparan tembaga, medan elektromagnetik aktif.",
      },
      {
        startRatio: 0.52,
        text: "Semua sinyal dipantau papan kontrol PCB secara otomatis agar stabil & aman.",
      },
    ],
  },
];

export interface DemoTimelineState {
  readonly timeSec: number;
  readonly explodeProgress: number;
  readonly modelPosition: Vec3;
  readonly modelRotation: Vec3;
  readonly pulseIntensity: number;
  readonly cameraPos: Vec3;
  readonly cameraTarget: Vec3;
}

export function getDemoTimelineState(timeSec: number): DemoTimelineState {
  const t = clamp(timeSec, 0, DEMO_VIDEO_CONFIG.durationSec);

  const explodeProgress = smoothstep(4.2, 5.8, t);
  const heroYaw =
    t < 4.5
      ? lerp(-0.48, 0.36, smoothstep(0, 4.5, t))
      : lerp(0.36, -0.52, smoothstep(4.5, 10.0, t));
  const pitch = lerp(0.14, 0.24, explodeProgress);

  const modelPosition: Vec3 = [0, 0.32 + Math.sin(t * 1.4) * 0.04, 0];
  const modelRotation: Vec3 = [pitch, heroYaw, 0];

  const cameraPos = lerpVec3([0.5, 0.85, 9.8], [2.8, 1.35, 10.6], explodeProgress);
  const cameraTarget = lerpVec3([0, -0.26, 0], [0, -0.22, 0], explodeProgress);

  const pulseIntensity = 0.8 + 0.55 * (0.5 + 0.5 * Math.sin(t * 4.5));

  return {
    timeSec: t,
    explodeProgress,
    modelPosition,
    modelRotation,
    pulseIntensity,
    cameraPos,
    cameraTarget,
  };
}
