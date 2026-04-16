import { NextResponse } from "next/server";
import fs from "fs";
import os from "os";
import path from "path";
import { promisify } from "util";
import { execFile } from "child_process";

const execFileAsync = promisify(execFile);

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

    const inputProps = {
      title: videoPackage.title || body.topic || "Document Video",
      hook: videoPackage.hook || "AI-generated video from uploaded content",
      scenes: videoPackage.scenes || [],
      closing: videoPackage.closing || "Thank you",
    };

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "remotion-render-"));
    const propsPath = path.join(tempDir, "props.json");
    const outputPath = path.join(tempDir, "document_video.mp4");

    fs.writeFileSync(propsPath, JSON.stringify(inputProps, null, 2), "utf-8");

    const remotionBin =
      process.platform === "win32"
        ? path.join(process.cwd(), "node_modules", ".bin", "remotion.cmd")
        : path.join(process.cwd(), "node_modules", ".bin", "remotion");

    const entryPath = path.join(process.cwd(), "remotion", "index.js");

    await execFileAsync(remotionBin, [
      "render",
      entryPath,
      "DocVideo",
      outputPath,
      `--props=${propsPath}`,
      "--codec=h264",
      "--overwrite",
    ]);

    const fileBuffer = fs.readFileSync(outputPath);

    return new Response(fileBuffer, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": 'attachment; filename="document_video.mp4"',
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