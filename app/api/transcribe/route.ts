import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "OPENAI_API_KEY is missing. Create .env.local in the project root and restart npm run dev.",
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!audio || !(audio instanceof File)) {
      return NextResponse.json(
        { error: "No audio file received by /api/transcribe." },
        { status: 400 }
      );
    }

    console.log("Audio received by backend:", {
      name: audio.name,
      type: audio.type,
      size: audio.size,
    });

    if (audio.size < 5000) {
      return NextResponse.json(
        {
          error: `Audio file too small: ${audio.size} bytes. Record for 5–7 seconds.`,
        },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const transcription = await openai.audio.transcriptions.create({
      file: audio,
      model: "whisper-1",
      response_format: "json",
    });

    console.log("Transcription success:", transcription);

    return NextResponse.json({
      transcript: transcription.text || "",
    });
  } catch (error: any) {
    console.error("FULL TRANSCRIPTION ERROR:", error);

    const message =
      error?.response?.data?.error?.message ||
      error?.error?.message ||
      error?.message ||
      "Unknown transcription error.";

    const status = error?.status || error?.response?.status || 500;

    return NextResponse.json(
      {
        error: `Transcription failed: ${message}`,
      },
      { status }
    );
  }
}