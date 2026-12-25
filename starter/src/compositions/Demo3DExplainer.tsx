import { Environment, PerspectiveCamera } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { DemoHardware3D } from "../components/DemoHardware3D";
import { CalloutItem, ExplainerHUD9x16 } from "../components/ExplainerHUD9x16";
import {
  DEMO_PALETTE,
  DEMO_SEGMENTS,
  DEMO_VIDEO_CONFIG,
  getDemoTimelineState,
} from "../data/demoConfig";
import { localToWorld } from "../data/mathUtils";

export const Demo3DExplainer: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const timeSec = frame / fps;
  const state = getDemoTimelineState(timeSec);

  const hookSegment = DEMO_SEGMENTS[0];
  const cutawaySegment = DEMO_SEGMENTS[1];
  const hookFrames = Math.round(
    (hookSegment.endSec - hookSegment.startSec) * fps,
  );
  const cutawayFrames = Math.round(
    (cutawaySegment.endSec - cutawaySegment.startSec) * fps,
  );

  // Dynamic localToWorld anchors so callouts lock tightly to exploded 3D parts
  const coilWorld = localToWorld(
    [0.24, 0.44, 0.05 + state.explodeProgress * 0.36],
    state.modelPosition,
    state.modelRotation,
  );
  const pcbWorld = localToWorld(
    [0.0, -0.34, -0.04 - state.explodeProgress * 0.14 + 0.08],
    state.modelPosition,
    state.modelRotation,
  );
  const shellWorld = localToWorld(
    [-0.55, 0.82, 0.24 + state.explodeProgress * 0.92],
    state.modelPosition,
    state.modelRotation,
  );

  const cutawayCallouts: readonly CalloutItem[] = [
    {
      id: "shell",
      label: "Casing ABS + Bezel Aluminium",
      sublabel: "Mode cutaway transparan",
      worldPos: shellWorld,
      labelX: 52,
      labelY: 485,
      accentColor: DEMO_PALETTE.accentCyan,
      delayFrames: 18,
      align: "left",
    },
    {
      id: "coil",
      label: "Kumparan Tembaga & Inti Sensor",
      sublabel: "Medan elektromagnetik aktif",
      worldPos: coilWorld,
      labelX: 924,
      labelY: 565,
      accentColor: DEMO_PALETTE.accentCopper,
      delayFrames: 24,
      align: "right",
    },
    {
      id: "pcb",
      label: "Papan Kontrol PCB & MCU",
      sublabel: "Pemantauan sinyal otomatis",
      worldPos: pcbWorld,
      labelX: 924,
      labelY: 1120,
      accentColor: DEMO_PALETTE.accentEmerald,
      delayFrames: 30,
      align: "right",
    },
  ];

  const telemetryStrip = (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 20px",
        borderRadius: 16,
        background: "rgba(255, 253, 249, 0.92)",
        border: "1.5px solid rgba(28, 25, 23, 0.12)",
        boxShadow: "0 8px 24px rgba(41, 37, 36, 0.08)",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <span
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: DEMO_PALETTE.textMuted,
          letterSpacing: "0.06em",
        }}
      >
        CUTAWAY STATE
      </span>
      <span
        style={{
          fontSize: 17,
          fontWeight: 800,
          color:
            state.explodeProgress > 0.2
              ? DEMO_PALETTE.accentCopper
              : DEMO_PALETTE.accentCyan,
        }}
      >
        {state.explodeProgress > 0.2
          ? `EXPLODED ${Math.round(state.explodeProgress * 100)}%`
          : "HERO EXTERIOR"}
      </span>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${DEMO_PALETTE.bgTop} 0%, ${DEMO_PALETTE.bgMid} 54%, ${DEMO_PALETTE.bgBot} 100%)`,
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
        }}
      >
        <PerspectiveCamera
          makeDefault
          fov={DEMO_VIDEO_CONFIG.fov}
          near={0.1}
          far={100}
          position={[
            state.cameraPos[0],
            state.cameraPos[1],
            state.cameraPos[2],
          ]}
          onUpdate={(cam) => {
            cam.lookAt(
              state.cameraTarget[0],
              state.cameraTarget[1],
              state.cameraTarget[2],
            );
          }}
        />

        {/* Calibrated 3-Point Studio Lighting + Offline Poly Haven CC0 HDRI */}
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
        <directionalLight
          position={[0, 1.4, -6]}
          intensity={0.42}
          color="#f8fafc"
        />

        <Environment
          files={staticFile("hdri/studio_small_03_1k.hdr")}
          resolution={256}
          frames={1}
          environmentIntensity={0.45}
        />

        <DemoHardware3D
          position={state.modelPosition}
          rotation={state.modelRotation}
          explodeProgress={state.explodeProgress}
          pulseIntensity={state.pulseIntensity}
        />
      </ThreeCanvas>

      {/* Chapter 1: Signature Opening Hook */}
      <Sequence durationInFrames={hookFrames}>
        <ExplainerHUD9x16
          segment={hookSegment}
          durationInFrames={hookFrames}
          cameraPos={state.cameraPos}
          cameraTarget={state.cameraTarget}
          telemetryStrip={telemetryStrip}
        />
      </Sequence>

      {/* Chapter 2: Exploded Schematic Cutaway + Dynamic 3D Callouts */}
      <Sequence from={hookFrames} durationInFrames={cutawayFrames}>
        <ExplainerHUD9x16
          segment={cutawaySegment}
          durationInFrames={cutawayFrames}
          cameraPos={state.cameraPos}
          cameraTarget={state.cameraTarget}
          callouts={cutawayCallouts}
          telemetryStrip={telemetryStrip}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
