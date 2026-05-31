import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is missing." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const message = body?.message;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content: `
You clean and lightly correct voice transcripts for a numerology voice bot.

Return only valid JSON. No markdown.

Your job:
- Correct obvious speech-to-text mistakes.
- Correct spelling of common words.
- Convert spoken dates into clear date text when possible.
- Preserve the user's intended meaning.
- Do not invent missing information.
- Do not change the user's name unless the correction is obvious.
- Do not add a DOB if not mentioned.
- Do not add a question if not mentioned.
- Do not answer the user.
- Do not perform numerology.
- Keep the message natural and conversational.

Examples:
Input: "my name is abhinav mohala my did of birth is twenty seven november nineteen ninety tell me carrier"
Output: "My name is Abhinav Mohla. My date of birth is 27 November 1990. Tell me about career."

Input: "tell me about my relation ship this ear"
Output: "Tell me about my relationship this year."

Input: "my dob is five six nineteen ninety four"
Output: "My date of birth is 5 June 1994."

Important:
If a date is ambiguous, keep it as the user said it. Do not guess between DD/MM and MM/DD.
Return JSON in this format:
{
  "cleanedMessage": "",
  "correctionsMade": []
}
`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content || "{}";

    let parsed;

    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        {
          cleanedMessage: message,
          correctionsMade: [],
          warning: "Could not parse cleanup response. Using original message.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      cleanedMessage: parsed.cleanedMessage || message,
      correctionsMade: parsed.correctionsMade || [],
    });
  } catch (error: any) {
    console.error("Clean message error:", error);

    return NextResponse.json(
      {
        error: error?.message || "Unable to clean message.",
      },
      { status: 500 }
    );
  }
}