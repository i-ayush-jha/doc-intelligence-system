import { NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import os from "os";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

export async function POST(request) {
  try {
    const body = await request.json();

    const backendResponse = await fetch(`${API_BASE_URL}/video-package`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const backendData = await backendResponse.json();

    if (!backendResponse.ok) {
      return NextResponse.json(
        { error: backendData.detail || "Failed to generate video package from backend." },
        { status: backendResponse.status }
      );
    }

    const videoPackage = backendData.video_package;

    if (!videoPackage || !videoPackage.scenes || !videoPackage.scenes.length) {
      return NextResponse.json(
        { error: "No scenes found in generated video package." },
        { status: 400 }
      );
    }

    const entry = path.join(process.cwd(), "remotion", "index.js");

    const bundled = await bundle({
      entryPoint: entry,
      webpackOverride: (config) => config,
    });

    const inputProps = {
      title: videoPackage.title || body.topic || "Document Video",
      hook: videoPackage.hook || "AI-generated video from uploaded content",
      scenes: videoPackage.scenes || [],
      closing: videoPackage.closing || "Thank you",
    };

    const composition = await selectComposition({
      serveUrl: bundled,
      id: "DocVideo",
      inputProps,
    });

    const outputLocation = path.join(
      os.tmpdir(),
      `doc_video_${Date.now()}.mp4`
    );

    await renderMedia({
      composition,
      serveUrl: bundled,
      codec: "h264",
      outputLocation,
      inputProps,
    });

    const fileBuffer = fs.readFileSync(outputLocation);

    return new Response(fileBuffer, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="document_video.mp4"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "Video render failed.",
      },
      { status: 500 }
    );
  }
}