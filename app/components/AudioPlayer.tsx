export default function AudioPlayer({ audioUrl }: { audioUrl: string }) {
  if (!audioUrl) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="mb-3 text-sm font-medium text-slate-200">Listen to your reading</p>
      <audio className="w-full" controls src={audioUrl} />
    </div>
  );
}
