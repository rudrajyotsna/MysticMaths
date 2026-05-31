import { NextResponse } from 'next/server';
import { getOpenAIClient } from '@/app/lib/openai';
import { buildNumerologyProfile } from '@/app/lib/numerology/buildNumerologyProfile';
import { buildReadingPrompt } from '@/app/lib/numerology/promptBuilder';
import { ReadingRequest } from '@/app/types/numerology';

function validateInput(input: Partial<ReadingRequest>) {
  const missingFields: string[] = [];
  if (!input.fullName?.trim()) missingFields.push('fullName');
  if (!input.dateOfBirth?.trim()) missingFields.push('dateOfBirth');
  if (!input.category?.trim()) missingFields.push('category');
  if (!input.question?.trim()) missingFields.push('question');

  if (input.dateOfBirth) {
    const dob = new Date(input.dateOfBirth);
    if (Number.isNaN(dob.getTime()) || dob > new Date()) missingFields.push('validDateOfBirth');
  }

  return missingFields;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ReadingRequest;
    const missingFields = validateInput(body);

    if (missingFields.length > 0) {
      return NextResponse.json({
        answer: '',
        profile: null,
        needsClarification: true,
        missingFields
      }, { status: 400 });
    }

    const profile = buildNumerologyProfile(body.fullName, body.dateOfBirth);
    const prompt = buildReadingPrompt(body, profile);
    const openai = getOpenAIClient();

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a careful, warm, non-fatalistic numerology guide. Follow the supplied structure and safety rules.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7
    });

    const answer = completion.choices[0]?.message?.content?.trim();

    if (!answer) {
      return NextResponse.json({ error: 'No reading generated.' }, { status: 502 });
    }

    return NextResponse.json({
      answer,
      profile,
      needsClarification: false,
      missingFields: []
    });
  } catch (error) {
    console.error('Reading API error:', error);
    return NextResponse.json({ error: 'Unable to generate reading.' }, { status: 500 });
  }
}
