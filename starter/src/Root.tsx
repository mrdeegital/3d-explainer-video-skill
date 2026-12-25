import React from "react";
import { Composition } from "remotion";
import { Demo3DExplainer } from "./compositions/Demo3DExplainer";
import { DEMO_VIDEO_CONFIG } from "./data/demoConfig";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Demo3DExplainer"
        component={Demo3DExplainer}
        durationInFrames={DEMO_VIDEO_CONFIG.durationInFrames}
        fps={DEMO_VIDEO_CONFIG.fps}
        width={DEMO_VIDEO_CONFIG.width}
        height={DEMO_VIDEO_CONFIG.height}
      />
    </>
  );
};
