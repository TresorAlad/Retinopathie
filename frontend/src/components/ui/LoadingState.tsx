export function LoadingState({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="animate-fade-in flex flex-col gap-4" role="status" aria-live="polite">
      <p className="text-sm font-medium text-[var(--color-ink-muted)]">{label}</p>
      <div className="space-y-3">
        <div className="skeleton h-10 w-full max-w-md" />
        <div className="skeleton h-32 w-full" />
        <div className="skeleton h-32 w-full" />
      </div>
    </div>
  );
}