# Mystic Maths

Mystic Maths is a numerology voice bot built with Next.js, Tailwind CSS, Node.js, OpenAI Whisper, GPT-4o-mini, and OpenAI Text-to-Speech.

## Folder Structure

```txt
mystic-maths/
├── app/              ← Next.js app, frontend, components, utilities, and API routes
├── public/           ← Static files
├── .env.example      ← Template for your API key
├── .gitignore        ← Protects secrets
├── next.config.js    ← Next.js configuration
├── package.json      ← Dependencies list
├── tailwind.config.js ← Styling
└── README.md
```

Inside `app/`, you will find:

```txt
app/
├── api/
│   ├── transcribe/route.ts
│   ├── reading/route.ts
│   └── speak/route.ts
├── components/
├── lib/
├── types/
├── globals.css
├── layout.tsx
└── page.tsx
```

## Features

- Name and date of birth input
- Voice question recording
- Speech-to-text transcription
- Backend numerology calculations
- AI-generated reading
- Text-to-speech playback
- Chat-style reading display
- Safety disclaimers

## Setup

```bash
npm install
cp .env.example .env.local
```

Add your OpenAI API key to `.env.local`:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

Run locally:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Important Notes

This project is for reflection, entertainment, and self-awareness. It does not provide medical, financial, legal, or professional advice.

The MVP uses English alphabet Pythagorean numerology. For non-English names, ask users to enter an English spelling.

## API Routes

### `/api/transcribe`
Accepts recorded audio and converts it to text using Whisper.

### `/api/reading`
Calculates numerology numbers and generates a structured reading using GPT-4o-mini.

### `/api/speak`
Converts the final answer into speech audio.

## Future Upgrades

- Hindi voice support
- Tarot add-on
- Vedic astrology add-on
- PDF reports
- User login
- Saved readings
- Payment gateway
- WhatsApp integration
- Daily numerology forecast
