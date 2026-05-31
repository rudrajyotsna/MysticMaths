import DisclaimerBanner from "./components/DisclaimerBanner";
import NumerologyForm from "./components/NumerologyForm";

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-6 text-white md:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-glow backdrop-blur md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-200">
                Mystic Maths
              </p>

              <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">
                A numerology voice guide that talks back.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
                Speak naturally. Share your name, date of birth, and question.
                Mystic Maths will extract the details, calculate your numbers,
                and give a voice-based reading.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200/20 bg-amber-200/10 px-5 py-4 text-sm text-amber-100">
              <p className="font-semibold">Try saying:</p>
              <p className="mt-2 text-amber-50/80">
                “My name is Riya, my DOB is 5 June 1994, tell me about my career.”
              </p>
            </div>
          </div>
        </header>

        <div className="mb-6">
          <DisclaimerBanner />
        </div>

        <NumerologyForm />
      </div>
    </main>
  );
}