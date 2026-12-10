import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { apiRequest } from '../api/client';
import type { Screening } from '../types';

export function ScreeningsPage() {
  const [items, setItems] = useState<Screening[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiRequest<Screening[]>(
          '/api/v1/screenings?skip=0&limit=50',
        );
        if (!cancelled) setItems(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Erreur');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <LoadingState label="Chargement des dépistages…" />;
  }
  if (error) {
    return (
      <p className="rounded-lg border border-red-200 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]">
        {error}
      </p>
    );
  }

  return (
    <div>
      <PageHeader
        title="Dépistages"
        description="Examens reçus depuis le terrain ou déposés via l’API. Ouvrez une ligne pour valider le diagnostic."
      />
      <ScreeningsTable items={items} />
    </div>
  );
}

function ScreeningsTable({ items }: { items: Screening[] }) {
  if (items.length === 0) {
    return (
      <div
        className="card-pro animate-fade-up mt-2 flex flex-col items-center px-8 py-16 text-center"
        style={{ animationDelay: '80ms' }}
      >
        <p className="text-base font-medium text-[var(--color-ink)]">
          Aucun dépistage pour le moment
        </p>
        <p className="mt-2 max-w-sm text-sm text-[var(--color-ink-muted)]">
          Les scans mobiles apparaîtront ici dès qu’ils seront synchronisés avec
          l’API.
        </p>
      </div>
    );
  }

  return (
    <div
      className="card-pro animate-fade-up overflow-hidden"
      style={{ animationDelay: '60ms' }}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-slate-50/80 text-[var(--color-ink-muted)]">
              <th className="px-5 py-3.5 font-medium">Réf.</th>
              <th className="px-5 py-3.5 font-medium">Patient</th>
              <th className="px-5 py-3.5 font-medium">Analyse IA</th>
              <th className="px-5 py-3.5 font-medium">Validation</th>
              <th className="px-5 py-3.5 font-medium">Date</th>
              <th className="w-10 px-2" aria-hidden />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {items.map((s, index) => (
              <tr
                key={s.id}
                className="table-row-interactive animate-fade-up opacity-0"
                style={{ animationDelay: `${100 + index * 45}ms` }}
              >
                <td className="px-5 py-4">
                  <Link
                    className="font-semibold text-[var(--color-accent)] transition-colors hover:text-[var(--color-accent-hover)]"
                    to={`/screenings/${s.id}`}
                  >
                    #{s.id}
                  </Link>
                </td>
                <td className="px-5 py-4 text-[var(--color-ink)]">
                  Patient {s.patient_id}
                </td>
                <td className="px-5 py-4">
                  <StatusBadge
                    label={
                      s.ai_stage
                        ? `${s.ai_status} · ${s.ai_stage}`
                        : s.ai_status
                    }
                    variant={
                      s.ai_status === 'completed'
                        ? 'completed'
                        : s.ai_status === 'rejected'
                          ? 'rejected'
                          : 'pending'
                    }
                  />
                </td>
                <td className="px-5 py-4">
                  <StatusBadge
                    label={s.diagnosis_status.replace('_', ' ')}
                    variant={
                      s.diagnosis_status === 'reviewed'
                        ? 'reviewed'
                        : 'pending_review'
                    }
                  />
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-[var(--color-ink-muted)]">
                  {new Date(s.created_at).toLocaleString('fr-FR', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </td>
                <td className="px-2 py-4">
                  <Link
                    to={`/screenings/${s.id}`}
                    className="inline-flex rounded-lg p-1 text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)]"
                    aria-label={`Ouvrir le dépistage ${s.id}`}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}