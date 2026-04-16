import React from "react";
import { Composition } from "remotion";
import { DocVideo } from "./DocVideo";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="DocVideo"
        component={DocVideo}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Document Video",
          hook: "Generated from uploaded content",
          scenes: [],
          closing: "Thank you",
        }}
      />
    </>
  );
};