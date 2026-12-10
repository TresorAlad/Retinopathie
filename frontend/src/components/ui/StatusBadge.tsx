const VARIANTS: Record<string, string> = {
  completed: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  pending: 'bg-amber-50 text-amber-900 ring-amber-600/15',
  rejected: 'bg-slate-100 text-slate-700 ring-slate-500/10',
  reviewed: 'bg-cyan-50 text-cyan-900 ring-cyan-600/15',
  pending_review: 'bg-violet-50 text-violet-900 ring-violet-600/15',
  error: 'bg-red-50 text-red-800 ring-red-600/15',
};

type StatusBadgeProps = {
  label: string;
  variant?: keyof typeof VARIANTS | string;
};

export function StatusBadge({ label, variant = 'pending' }: StatusBadgeProps) {
  const styles =
    VARIANTS[variant] ?? 'bg-slate-100 text-slate-700 ring-slate-500/10';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles}`}
    >
      {label}
    </span>
  );
}