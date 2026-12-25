import React from "react";
import { TIKTOK_SAFE_ZONE } from "../data/demoConfig";

interface TikTokSafeZoneProps {
  readonly header?: React.ReactNode;
  readonly subHeader?: React.ReactNode;
  readonly middleOverlay?: React.ReactNode;
  readonly caption?: React.ReactNode;
  readonly children?: React.ReactNode;
  /** Toggle semi-transparent debug safe-zone guides (keep false for final renders) */
  readonly showDevGuide?: boolean;
  readonly opacity?: number;
}

/**
 * Centralized TikTok 9:16 Safe-Zone container.
 * Enforces:
 * - Top exclusion >= 250 px (titles start at Y = 254 px)
 * - Bottom exclusion >= 380 px (captions sit at Y = 1372..1495 px)
 * - Right exclusion >= 144 px (clears TikTok's right social icon column)
 */
export const TikTokSafeZone: React.FC<TikTokSafeZoneProps> = ({
  header,
  subHeader,
  middleOverlay,
  caption,
  children,
  showDevGuide = false,
  opacity = 1,
}) => {
  const {
    topMarginPx,
    bottomMarginPx,
    leftPaddingPx,
    rightMarginPx,
    captionTopPx,
  } = TIKTOK_SAFE_ZONE;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
      }}
    >
      {showDevGuide ? (
        <div style={{ position: "absolute", inset: 0, zIndex: 99 }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: topMarginPx,
              backgroundColor: "rgba(239, 68, 68, 0.16)",
              borderBottom: "2px dashed #ef4444",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: bottomMarginPx,
              backgroundColor: "rgba(239, 68, 68, 0.16)",
              borderTop: "2px dashed #ef4444",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              right: 0,
              width: rightMarginPx,
              backgroundColor: "rgba(245, 158, 11, 0.16)",
              borderLeft: "2px dashed #f59e0b",
            }}
          />
        </div>
      ) : null}

      {header ? (
        <div
          style={{
            position: "absolute",
            top: topMarginPx + 4,
            left: leftPaddingPx,
            right: rightMarginPx,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 10,
          }}
        >
          {header}
          {subHeader}
        </div>
      ) : null}

      {middleOverlay ? (
        <div
          style={{
            position: "absolute",
            top: captionTopPx - 102,
            left: leftPaddingPx,
            right: rightMarginPx,
          }}
        >
          {middleOverlay}
        </div>
      ) : null}

      {caption ? (
        <div
          style={{
            position: "absolute",
            top: captionTopPx,
            left: leftPaddingPx,
            right: rightMarginPx,
          }}
        >
          {caption}
        </div>
      ) : null}

      {children}
    </div>
  );
};
