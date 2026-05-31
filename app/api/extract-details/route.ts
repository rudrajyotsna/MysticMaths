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
    const message = body?.message || "";

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content: `
You extract numerology user details from natural language.

Return only valid JSON. No markdown.

Extract:
- fullName
- preferredName
- dateOfBirth in YYYY-MM-DD format if possible
- category: Career, Relationship, Health, Wealth, General
- question
- missingFields

Rules:
- If date is ambiguous, keep dateOfBirth empty.
- If the user says "career", category is Career.
- If the user says "love", "marriage", "partner", category is Relationship.
- If the user says "money", "finance", "wealth", category is Wealth.
- If the user says "health", "stress", "wellbeing", category is Health.
- If no category is clear, use General.
- missingFields can include: fullName, dateOfBirth, question.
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
        { error: "Could not parse extracted details.", raw },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error("Extract details error:", error);

    return NextResponse.json(
      {
        error:
          error?.message || "Unable to extract user details from message.",
      },
      { status: 500 }
    );
  }
}