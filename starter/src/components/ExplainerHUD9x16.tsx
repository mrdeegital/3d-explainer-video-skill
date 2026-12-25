import { Audio } from "@remotion/media";
import React from "react";
import {
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DEMO_HIGHLIGHT_TERMS,
  DEMO_PALETTE,
  DEMO_VIDEO_CONFIG,
  DemoSegmentConfig,
} from "../data/demoConfig";
import { projectWorldToScreen, Vec3 } from "../data/mathUtils";
import { TikTokSafeZone } from "./TikTokSafeZone";

export interface CalloutItem {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly worldPos: Vec3;
  readonly labelX: number;
  readonly labelY: number;
  readonly accentColor?: string;
  readonly delayFrames?: number;
  readonly align?: "left" | "right";
}

interface ExplainerHUD9x16Props {
  readonly segment: DemoSegmentConfig;
  readonly durationInFrames: number;
  readonly cameraPos: Vec3;
  readonly cameraTarget: Vec3;
  readonly callouts?: readonly CalloutItem[];
  readonly telemetryStrip?: React.ReactNode;
  readonly showDevGuide?: boolean;
}

function renderHighlighted(text: string, accentColor: string): React.ReactNode {
  const parts = text.split(DEMO_HIGHLIGHT_TERMS);
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <span key={idx} style={{ color: accentColor, fontWeight: 800 }}>
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Reusable 9:16 editorial documentary HUD with deterministic 3D->2D SVG callout
 * leader lines, TikTokSafeZone enforcement, optional VO playback, and highlighted captions.
 */
export const ExplainerHUD9x16: React.FC<ExplainerHUD9x16Props> = ({
  segment,
  durationInFrames,
  cameraPos,
  cameraTarget,
  callouts = [],
  telemetryStrip,
  showDevGuide = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const sceneOpacity = enterOpacity * exitOpacity;

  const titleSlide = interpolate(
    spring({ frame, fps, config: { damping: 24, stiffness: 120 } }),
    [0, 1],
    [16, 0],
  );

  const progress = Math.min(
    0.999,
    Math.max(0, frame / Math.max(1, durationInFrames)),
  );
  let activeCueIdx = 0;
  for (let i = 0; i < segment.subtitleCues.length; i++) {
    if (progress >= segment.subtitleCues[i].startRatio) {
      activeCueIdx = i;
    }
  }
  const activeCue = segment.subtitleCues[activeCueIdx] ?? {
    startRatio: 0,
    text: segment.voText,
  };
  const cueStartFrame = Math.round(activeCue.startRatio * durationInFrames);
  const cueLocalFrame = Math.max(0, frame - cueStartFrame);
  const cueOpacity = interpolate(cueLocalFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cueY = interpolate(cueLocalFrame, [0, 10], [8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headerNode = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${titleSlide}px)`,
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "7px 18px",
          borderRadius: 999,
          background: "rgba(255, 253, 249, 0.94)",
          border: `1.5px solid ${segment.accentColor}48`,
          boxShadow: "0 6px 18px rgba(41, 37, 36, 0.08)",
          marginBottom: 12,
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: segment.accentColor,
            boxShadow: `0 0 10px ${segment.accentColor}`,
          }}
        />
        <span
          style={{
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: segment.accentColor,
          }}
        >
          {segment.badge}
        </span>
      </div>

      <div
        style={{
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: "-0.02em",
          lineHeight: 1.16,
          color: DEMO_PALETTE.textDark,
          textShadow: "0 2px 14px rgba(253, 251, 245, 0.96)",
        }}
      >
        {segment.onScreenTitle}
      </div>
    </div>
  );

  const captionNode = (
    <div
      style={{
        background: "rgba(255, 253, 249, 0.95)",
        border: `1.5px solid ${segment.accentColor}42`,
        borderRadius: 20,
        padding: "16px 24px",
        boxShadow: "0 14px 36px rgba(41, 37, 36, 0.11)",
        opacity: cueOpacity,
        transform: `translateY(${cueY}px)`,
        textAlign: "center",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 23,
          fontWeight: 500,
          lineHeight: 1.35,
          color: DEMO_PALETTE.textDark,
          letterSpacing: "-0.01em",
        }}
      >
        {renderHighlighted(activeCue.text, segment.accentColor)}
      </div>
    </div>
  );

  return (
    <TikTokSafeZone
      opacity={sceneOpacity}
      header={headerNode}
      middleOverlay={telemetryStrip}
      caption={captionNode}
      showDevGuide={showDevGuide}
    >
      {segment.audioFile ? (
        <Sequence durationInFrames={durationInFrames}>
          <Audio src={staticFile(segment.audioFile)} />
        </Sequence>
      ) : null}

      {callouts.length > 0 && (
        <svg
          width={DEMO_VIDEO_CONFIG.width}
          height={DEMO_VIDEO_CONFIG.height}
          viewBox={`0 0 ${DEMO_VIDEO_CONFIG.width} ${DEMO_VIDEO_CONFIG.height}`}
          style={{ position: "absolute", inset: 0 }}
        >
          {callouts.map((c) => {
            const delay = c.delayFrames ?? 14;
            if (frame < delay) return null;
            const p = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 22, stiffness: 120 },
            });

            const pt = projectWorldToScreen(
              c.worldPos,
              cameraPos,
              cameraTarget,
              DEMO_VIDEO_CONFIG.width,
              DEMO_VIDEO_CONFIG.height,
              DEMO_VIDEO_CONFIG.fov,
            );
            const accent = c.accentColor ?? segment.accentColor;
            const isRight = (c.align ?? "left") === "right";
            const elbowX = isRight ? c.labelX - 24 : c.labelX + 24;
            const midX = pt.x + (elbowX - pt.x) * p;
            const midY = pt.y + (c.labelY - pt.y) * p;

            return (
              <g key={c.id} opacity={p}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={11 + (1 - p) * 10}
                  fill="none"
                  stroke={accent}
                  strokeWidth={2}
                  strokeOpacity={0.38}
                />
                <circle cx={pt.x} cy={pt.y} r={5.5} fill={accent} />
                <circle cx={pt.x} cy={pt.y} r={2.4} fill="#FFFDF9" />
                <polyline
                  points={`${pt.x},${pt.y} ${midX},${midY} ${c.labelX},${c.labelY}`}
                  fill="none"
                  stroke={accent}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={0.88}
                />
              </g>
            );
          })}
        </svg>
      )}

      {callouts.map((c) => {
        const delay = c.delayFrames ?? 14;
        if (frame < delay) return null;
        const p = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: { damping: 22, stiffness: 120 },
        });
        const accent = c.accentColor ?? segment.accentColor;
        const isRight = (c.align ?? "left") === "right";

        return (
          <div
            key={c.id}
            style={{
              position: "absolute",
              left: isRight ? undefined : c.labelX,
              right: isRight ? DEMO_VIDEO_CONFIG.width - c.labelX : undefined,
              top: c.labelY - 28,
              transform: `translateY(${(1 - p) * 10}px)`,
              opacity: p,
              background: "rgba(255, 253, 249, 0.95)",
              border: `1.5px solid ${accent}48`,
              borderLeft: isRight
                ? `1.5px solid ${accent}48`
                : `5px solid ${accent}`,
              borderRight: isRight
                ? `5px solid ${accent}`
                : `1.5px solid ${accent}48`,
              borderRadius: 14,
              padding: "10px 15px",
              boxShadow: "0 10px 26px rgba(41, 37, 36, 0.11)",
              maxWidth: 330,
              fontFamily:
                "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
            }}
          >
            <div
              style={{
                fontSize: 17.5,
                fontWeight: 700,
                color: DEMO_PALETTE.textDark,
                lineHeight: 1.2,
              }}
            >
              {c.label}
            </div>
            {c.sublabel ? (
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 500,
                  color: DEMO_PALETTE.textMuted,
                  marginTop: 4,
                  lineHeight: 1.28,
                }}
              >
                {c.sublabel}
              </div>
            ) : null}
          </div>
        );
      })}
    </TikTokSafeZone>
  );
};
