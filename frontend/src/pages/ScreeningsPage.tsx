import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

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
        const data = await apiRequest<Screening[]>('/api/v1/screenings?skip=0&limit=50');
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
    return <p className="text-slate-600">Chargement des dépistages…</p>;
  }
  if (error) {
    return <p className="text-red-700">{error}</p>;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold">Dépistages récents</h2>
      <p className="mt-1 text-sm text-slate-600">
        Événements envoyés par l&apos;application mobile et via l&apos;API médecin.
      </p>
      <ScreeningsTable items={items} />
    </div>
  );
}

function ScreeningsTable({ items }: { items: Screening[] }) {
  if (items.length === 0) {
    return (
      <p className="mt-8 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
        Aucun dépistage enregistré.
      </p>
    );
  }

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-medium">#</th>
            <th className="px-4 py-3 font-medium">Patient</th>
            <th className="px-4 py-3 font-medium">IA</th>
            <th className="px-4 py-3 font-medium">Diagnostic</th>
            <th className="px-4 py-3 font-medium">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((s) => (
            <tr key={s.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link className="font-medium text-teal-700 hover:underline" to={`/screenings/${s.id}`}>
                  {s.id}
                </Link>
              </td>
              <td className="px-4 py-3">#{s.patient_id}</td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
                  {s.ai_status}
                  {s.ai_stage ? ` · ${s.ai_stage}` : ''}
                </span>
              </td>
              <td className="px-4 py-3">{s.diagnosis_status}</td>
              <td className="px-4 py-3 text-slate-500">
                {new Date(s.created_at).toLocaleString('fr-FR')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}