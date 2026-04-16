import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const SceneSlide = ({ scene, accent = "#3b82f6" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    fps,
    frame,
    config: {
      damping: 200,
      stiffness: 100,
      mass: 0.8,
    },
  });

  const translateY = interpolate(entrance, [0, 1], [40, 0]);
  const opacity = entrance;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        color: "white",
        padding: 70,
        justifyContent: "space-between",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "rgba(255,255,255,0.12)",
            border: `1px solid ${accent}`,
            borderRadius: 999,
            padding: "10px 18px",
            fontSize: 24,
            marginBottom: 24,
          }}
        >
          Scene {scene.scene_number}
        </div>

        <h1
          style={{
            fontSize: 58,
            lineHeight: 1.1,
            margin: 0,
            marginBottom: 22,
            maxWidth: 1300,
          }}
        >
          {scene.headline || scene.scene_title}
        </h1>

        <div style={{ maxWidth: 1250 }}>
          {(scene.bullets || []).map((bullet, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                alignItems: "flex-start",
                marginBottom: 18,
                fontSize: 28,
                lineHeight: 1.5,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  background: accent,
                  borderRadius: "50%",
                  marginTop: 14,
                  marginRight: 16,
                  flexShrink: 0,
                }}
              />
              <div>{bullet}</div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            maxWidth: "70%",
            fontSize: 26,
            lineHeight: 1.6,
            color: "#dbeafe",
          }}
        >
          {scene.narration}
        </div>

        <div
          style={{
            fontSize: 20,
            color: "#93c5fd",
            textAlign: "right",
            maxWidth: 400,
          }}
        >
          {scene.source}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const DocVideo = ({ title, hook, scenes = [], closing }) => {
  const { fps } = useVideoConfig();

  let accumulatedFrames = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      <Sequence from={0} durationInFrames={90}>
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at top left, #1d4ed8 0%, #020617 70%)",
            color: "white",
            fontFamily: "Arial, sans-serif",
            padding: 80,
            justifyContent: "center",
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              fontSize: 22,
              border: "1px solid rgba(255,255,255,0.2)",
              padding: "10px 18px",
              borderRadius: 999,
              marginBottom: 24,
            }}
          >
            AI Generated Video
          </div>
          <h1
            style={{
              fontSize: 72,
              lineHeight: 1.1,
              margin: 0,
              maxWidth: 1200,
            }}
          >
            {title}
          </h1>
          <p
            style={{
              marginTop: 24,
              fontSize: 32,
              color: "#dbeafe",
              maxWidth: 1200,
              lineHeight: 1.5,
            }}
          >
            {hook}
          </p>
        </AbsoluteFill>
      </Sequence>

      {scenes.map((scene, index) => {
        const durationInFrames = Math.max(60, (scene.duration_sec || 10) * fps);
        const from = 90 + accumulatedFrames;
        accumulatedFrames += durationInFrames;

        return (
          <Sequence key={index} from={from} durationInFrames={durationInFrames}>
            <SceneSlide scene={scene} />
          </Sequence>
        );
      })}

      <Sequence from={90 + accumulatedFrames} durationInFrames={90}>
        <AbsoluteFill
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #111827 100%)",
            color: "white",
            fontFamily: "Arial, sans-serif",
            padding: 80,
            justifyContent: "center",
            alignItems: "flex-start",
          }}
        >
          <h2
            style={{
              fontSize: 56,
              margin: 0,
              marginBottom: 22,
            }}
          >
            Closing Summary
          </h2>
          <p
            style={{
              fontSize: 30,
              lineHeight: 1.7,
              color: "#dbeafe",
              maxWidth: 1200,
            }}
          >
            {closing}
          </p>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};