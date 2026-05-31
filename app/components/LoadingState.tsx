export default function LoadingState({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-300">
      <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
      {label}
    </div>
  );
}
