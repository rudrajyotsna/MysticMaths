"use client";

import { useEffect, useRef, useState } from "react";
import VoiceRecorder from "./VoiceRecorder";
import LoadingState from "./LoadingState";
import NumberCard from "./NumberCard";
import ChatWindow, { ChatMessage } from "./ChatWindow";
import { NumerologyProfile, ReadingCategory } from "@/app/types/numerology";

const categories: { label: string; value: ReadingCategory }[] = [
  { label: "Career", value: "career" },
  { label: "Relationship", value: "relationship" },
  { label: "Health & Wellbeing", value: "health" },
  { label: "Wealth", value: "wealth" },
  { label: "General Life Path", value: "general" },
];

const followUpSuggestions = [
  "Go deeper into my career",
  "Tell me about my relationship pattern",
  "Explain my Personal Year",
  "What should I focus on this month?",
  "Tell me about money mindset",
];

type ExtractedDetails = {
  fullName?: string;
  preferredName?: string;
  dateOfBirth?: string;
  category?: string;
  question?: string;
  missingFields?: string[];
};

export default function NumerologyForm() {
  const [fullName, setFullName] = useState("");
  const [preferredName, setPreferredName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [category, setCategory] = useState<ReadingCategory>("general");
  const [question, setQuestion] = useState("");
  const [activePanel, setActivePanel] = useState<"chat" | "details" | "profile">(
  "chat");

  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<NumerologyProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, I’m Mystic Maths. Tell me your name, date of birth, and what you want to know. You can speak naturally, like: My name is Riya Sharma, my date of birth is 5 June 1994, and I want to know about my career.",
    },
  ]);
  const [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioUrl || !audioRef.current) return;

    audioRef.current.play().catch(() => {
      setStatus("Voice is ready. Tap play to listen.");
    });
  }, [audioUrl]);

  function normalizeCategory(value?: string): ReadingCategory {
    const raw = (value || "").toLowerCase();

    if (
      raw.includes("career") ||
      raw.includes("job") ||
      raw.includes("business") ||
      raw.includes("work")
    ) {
      return "career";
    }

    if (
      raw.includes("relationship") ||
      raw.includes("love") ||
      raw.includes("marriage") ||
      raw.includes("partner")
    ) {
      return "relationship";
    }

    if (
      raw.includes("health") ||
      raw.includes("wellbeing") ||
      raw.includes("wellness") ||
      raw.includes("stress")
    ) {
      return "health";
    }

    if (
      raw.includes("wealth") ||
      raw.includes("money") ||
      raw.includes("finance") ||
      raw.includes("income")
    ) {
      return "wealth";
    }

    return "general";
  }

  function getDisplayCategory(value: ReadingCategory) {
    return (
      categories.find((item) => item.value === value)?.label ||
      "General Life Path"
    );
  }

  function hasQuestionIntent(message: string) {
    const raw = message.toLowerCase();

    return (
      raw.includes("tell me") ||
      raw.includes("what") ||
      raw.includes("how") ||
      raw.includes("career") ||
      raw.includes("relationship") ||
      raw.includes("love") ||
      raw.includes("marriage") ||
      raw.includes("health") ||
      raw.includes("wealth") ||
      raw.includes("money") ||
      raw.includes("finance") ||
      raw.includes("focus") ||
      raw.includes("future") ||
      raw.includes("reading") ||
      raw.includes("prediction") ||
      raw.includes("guide") ||
      raw.includes("know")
    );
  }

  function buildMissingDetailsPrompt(
    nextFullName: string,
    nextDob: string,
    nextQuestion: string
  ) {
    const missing: string[] = [];

    if (!nextFullName.trim()) missing.push("your full name");
    if (!nextDob.trim()) missing.push("your date of birth");
    if (!nextQuestion.trim()) missing.push("what you want to know");

    if (missing.length === 0) return "";

    if (missing.length === 1) {
      return `Sure. Please share ${missing[0]} so I can create your numerology reading.`;
    }

    return `Sure. Please share ${missing.join(
      " and "
    )} so I can create your numerology reading.`;
  }

  function validateBeforeReading(
    nextFullName: string,
    nextDob: string,
    nextQuestion: string
  ) {
    if (!nextFullName.trim()) return "Please share your full name.";
    if (!nextDob.trim()) return "Please share your date of birth.";
    if (!nextQuestion.trim()) return "Please ask a question.";
    if (!/^[a-zA-Z\s'.-]+$/.test(nextFullName)) {
      return "Please enter your name in English letters for this MVP.";
    }
    return "";
  }

  async function cleanUserMessage(message: string): Promise<string> {
    try {
      const response = await fetch("/api/clean-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        console.warn("Message cleanup failed:", data);
        return message;
      }

      return data?.cleanedMessage || message;
    } catch (error) {
      console.warn("Message cleanup error:", error);
      return message;
    }
  }

  async function extractDetailsFromMessage(
    message: string
  ): Promise<ExtractedDetails> {
    const response = await fetch("/api/extract-details", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.error || "Could not understand the message.");
    }

    return data || {};
  }

  async function createSpeech(answer: string) {
    try {
      setStatus("Preparing Mystic Maths voice...");

      const response = await fetch("/api/speak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: answer }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || "Speech failed.");
      }

      const audioBlob = await response.blob();
      const audioObjectUrl = URL.createObjectURL(audioBlob);

      setAudioUrl(audioObjectUrl);
      setStatus("Mystic Maths is speaking...");
    } catch (error) {
      console.error(error);
      setStatus("Your reading was generated, but voice playback failed.");
    }
  }

  async function generateReading(payload: {
    fullName: string;
    preferredName: string;
    dateOfBirth: string;
    category: ReadingCategory;
    question: string;
    userMessage: ChatMessage;
  }) {
    setLoading(true);
    setError("");
    setAudioUrl("");
    setStatus("Calculating your numbers...");

    try {
      const history = [...messages, payload.userMessage].filter((message) =>
        message.content.trim()
      );

      const response = await fetch("/api/reading", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: payload.fullName,
          preferredName: payload.preferredName || payload.fullName,
          dateOfBirth: payload.dateOfBirth,
          category: payload.category,
          question: payload.question,
          conversationHistory: history,
        }),
      });

      setStatus("Generating your reading...");

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error || "Reading failed.");
      }

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.answer,
      };

      setProfile(data.profile);
      setMessages((prev) => [...prev, assistantMessage]);

      await createSpeech(data.answer);

      setQuestion("");
      setStatus("Mystic Maths has answered. You can ask a follow-up.");
    } catch (error: any) {
      console.error(error);
      setError(error?.message || "Something went wrong. Please try again.");
      setStatus("");
    } finally {
      setLoading(false);
    }
  }

  async function handleUserMessage(rawMessage: string) {
    const originalMessage = rawMessage.trim();

    if (!originalMessage) {
      setError("Please type or speak your message.");
      return;
    }

    setError("");
    setStatus("Cleaning your message...");

    try {
      setLoading(true);

      const cleanedMessage = await cleanUserMessage(originalMessage);

      const userMessage: ChatMessage = {
        role: "user",
        content:
          cleanedMessage !== originalMessage
            ? `${cleanedMessage}\n\nOriginal voice note: ${originalMessage}`
            : cleanedMessage,
      };

      setMessages((prev) => [...prev, userMessage]);

      setStatus("Reading your details...");

      const extracted = await extractDetailsFromMessage(cleanedMessage);

      const nextFullName = extracted.fullName?.trim() || fullName;
      const nextPreferredName =
        extracted.preferredName?.trim() || preferredName || nextFullName;
      const nextDateOfBirth = extracted.dateOfBirth?.trim() || dateOfBirth;
      const nextCategory = normalizeCategory(extracted.category || category);

      const extractedQuestion = extracted.question?.trim() || "";

      const nextQuestion =
        extractedQuestion ||
        question.trim() ||
        (hasQuestionIntent(cleanedMessage) ? cleanedMessage : "");

      setFullName(nextFullName);
      setPreferredName(nextPreferredName);
      setDateOfBirth(nextDateOfBirth);
      setCategory(nextCategory);
      setQuestion(nextQuestion);

      const missingPrompt = buildMissingDetailsPrompt(
        nextFullName,
        nextDateOfBirth,
        nextQuestion
      );

      if (missingPrompt) {
        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: missingPrompt,
        };

        setMessages((prev) => [...prev, assistantMessage]);
        await createSpeech(missingPrompt);
        setStatus("Waiting for your details.");
        return;
      }

      const validationError = validateBeforeReading(
        nextFullName,
        nextDateOfBirth,
        nextQuestion
      );

      if (validationError) {
        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: validationError,
        };

        setMessages((prev) => [...prev, assistantMessage]);
        await createSpeech(validationError);
        setStatus("Please correct the details.");
        return;
      }

      await generateReading({
        fullName: nextFullName,
        preferredName: nextPreferredName,
        dateOfBirth: nextDateOfBirth,
        category: nextCategory,
        question: nextQuestion,
        userMessage,
      });
    } catch (error: any) {
      console.error(error);

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content:
          "I could not understand that clearly. Please say your name, date of birth, and your question again.",
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setError(error?.message || "Something went wrong. Please try again.");
      setStatus("");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    handleUserMessage(question);
  }

  function handleVoiceTranscript(transcript: string) {
    setQuestion(transcript);
    handleUserMessage(transcript);
  }

  function handleFollowUp(text: string) {
    setQuestion(text);
    handleUserMessage(text);
  }

  return (
  <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-4 shadow-glow backdrop-blur md:p-6">
      <div className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-slate-950/60 p-2">
        {[
          { id: "chat", label: "1. Talk" },
          { id: "details", label: "2. Your Details" },
          { id: "profile", label: "3. Numbers" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActivePanel(tab.id as "chat" | "details" | "profile")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activePanel === tab.id
                ? "bg-amber-300 text-slate-950"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activePanel === "chat" && (
        <div>
          <div className="mb-5 rounded-[1.5rem] border border-amber-200/15 bg-gradient-to-br from-amber-200/10 to-purple-400/10 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">
              Voice-first chat
            </p>

            <h2 className="mt-3 text-2xl font-semibold">
              Speak or type naturally.
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Mystic Maths can understand your name, date of birth, category,
              and question from one message.
            </p>
          </div>

          <div className="h-[420px] overflow-y-auto rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-4">
            <ChatWindow messages={messages} />
          </div>

          {status && (
            <div className="mt-4">
              <LoadingState label={status} />
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-2xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-200">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-5">
            <label className="block">
              <span className="text-sm font-medium text-slate-200">
                Your message
              </span>

              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                className="mt-2 min-h-28 w-full resize-none rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none ring-amber-300/40 placeholder:text-slate-600 focus:border-amber-200/40 focus:ring-2"
                placeholder="Example: My name is Abhinav Mohla, DOB is 27 November 1990, tell me about my career."
              />
            </label>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-2">
                <VoiceRecorder
                  onTranscript={handleVoiceTranscript}
                  onStatus={setStatus}
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:opacity-60"
                >
                  {loading ? "Thinking..." : "Send"}
                </button>
              </div>

              <p className="text-xs text-slate-400">
                Voice input is auto-cleaned before reading.
              </p>
            </div>
          </form>

          {messages.length > 1 && (
            <div className="mt-5">
              <p className="mb-3 text-sm font-medium text-slate-200">
                Quick follow-ups
              </p>

              <div className="flex flex-wrap gap-2">
                {followUpSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleFollowUp(item)}
                    disabled={loading}
                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-200 transition hover:border-amber-200/40 hover:bg-amber-200/10 disabled:opacity-50"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-100">
                  Voice response
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Once ready, you can play or replay the answer here.
                </p>
              </div>

              {audioUrl ? (
                <button
                  type="button"
                  onClick={() => audioRef.current?.play()}
                  className="rounded-full border border-amber-200/20 bg-amber-200/10 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-200/20"
                >
                  Replay voice
                </button>
              ) : null}
            </div>

            {audioUrl ? (
              <audio
                ref={audioRef}
                controls
                src={audioUrl}
                className="mt-3 w-full"
              />
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-white/10 bg-slate-950/40 p-4 text-sm text-slate-400">
                Voice will appear after Mystic Maths answers.
              </div>
            )}
          </div>
        </div>
      )}

      {activePanel === "details" && (
        <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">
            Your details
          </p>

          <h2 className="mt-3 text-2xl font-semibold">
            Confirm or correct your details.
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Mystic Maths will try to extract these from your voice. You can
            edit them anytime before asking another question.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Full name</span>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none ring-amber-300/40 placeholder:text-slate-600 focus:border-amber-200/40 focus:ring-2"
                placeholder="Your full name"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Preferred name</span>
              <input
                value={preferredName}
                onChange={(event) => setPreferredName(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none ring-amber-300/40 placeholder:text-slate-600 focus:border-amber-200/40 focus:ring-2"
                placeholder="Optional"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Date of birth</span>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(event) => setDateOfBirth(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none ring-amber-300/40 focus:border-amber-200/40 focus:ring-2"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Reading category</span>
              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as ReadingCategory)
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none ring-amber-300/40 focus:border-amber-200/40 focus:ring-2"
              >
                {categories.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                    className="bg-slate-950 text-white"
                  >
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {activePanel === "profile" && (
        <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/60 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">
            Numerology profile
          </p>

          <h2 className="mt-3 text-2xl font-semibold">
            Your calculated numbers.
          </h2>

          {profile ? (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
              <NumberCard title="Life Path" value={profile.lifePath} />
              <NumberCard title="Birthday" value={profile.birthday} />
              <NumberCard title="Expression" value={profile.expression} />
              <NumberCard title="Soul Urge" value={profile.soulUrge} />
              <NumberCard title="Personality" value={profile.personality} />
              <NumberCard title="Personal Year" value={profile.personalYear} />
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm leading-6 text-slate-400">
              Your numbers will appear after Mystic Maths has your name and date
              of birth.
            </div>
          )}
        </div>
      )}
    </section>

    <aside className="space-y-5">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-200">
          Current session
        </p>

        <div className="mt-5 space-y-3 text-sm">
          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-slate-500">Name</p>
            <p className="mt-1 font-medium text-slate-100">
              {fullName || "Not captured yet"}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-slate-500">DOB</p>
            <p className="mt-1 font-medium text-slate-100">
              {dateOfBirth || "Not captured yet"}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-slate-500">Category</p>
            <p className="mt-1 font-medium text-slate-100">
              {getDisplayCategory(category)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-amber-200/15 bg-amber-200/10 p-5">
        <p className="text-sm font-semibold text-amber-100">
          How to use it
        </p>

        <ol className="mt-3 space-y-2 text-sm leading-6 text-amber-50/80">
          <li>1. Click Speak or type your message.</li>
          <li>2. Share name, DOB, and question.</li>
          <li>3. Confirm details if needed.</li>
          <li>4. Ask follow-ups after the reading.</li>
        </ol>
      </div>
    </aside>
  </div>
);
}