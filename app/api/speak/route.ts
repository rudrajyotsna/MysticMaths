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
            "OPENAI_API_KEY is missing. Please add it in .env.local and restart the server.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const text = body?.text;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required for voice generation." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const speechText = text
      .replace(/\*\*/g, "")
      .replace(/#{1,6}\s/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .slice(0, 3500);

    const mp3 = await openai.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: "marin",
      input: speechText,
      instructions:
        "Speak in a warm, natural, calm Indian-English friendly tone. Sound like a thoughtful numerology guide, not a robot. Use gentle pacing, slight emotion, and conversational intonation. Avoid sounding dramatic, scary, or overly mystical.",
      response_format: "mp3",
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error: any) {
    console.error("TTS error:", error);

    const message =
      error?.response?.data?.error?.message ||
      error?.error?.message ||
      error?.message ||
      "Unable to generate voice response.";

    return NextResponse.json(
      { error: `Voice generation failed: ${message}` },
      { status: error?.status || 500 }
    );
  }
}