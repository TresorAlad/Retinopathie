import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { apiRequest, fetchImageBlob } from '../api/client';
import { CONSTANTS_LABELS, STAGE_OPTIONS, type Screening } from '../types';

export function ScreeningDetailPage() {
  const { id } = useParams();
  const screeningId = Number(id);
  const [screening, setScreening] = useState<Screening | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const imageUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiRequest<Screening>(
          `/api/v1/screenings/${screeningId}`,
        );
        if (cancelled) return;
        setScreening(data);
        setStage(data.diagnosis ?? '');
        setNote(data.diagnosis_note ?? '');
        const objectUrl = await fetchImageBlob(screeningId);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        imageUrlRef.current = objectUrl;
        setImageUrl(objectUrl);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Erreur');
      }
    })();
    return () => {
      cancelled = true;
      if (imageUrlRef.current) {
        URL.revokeObjectURL(imageUrlRef.current);
        imageUrlRef.current = null;
      }
    };
  }, [screeningId]);

  async function submitDiagnosis(e: FormEvent) {
    e.preventDefault();
    if (!stage) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      const updated = await apiRequest<Screening>(
        `/api/v1/screenings/${screeningId}/diagnosis`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            diagnosis: stage,
            note: note.trim() || null,
          }),
        },
      );
      setScreening(updated);
      setSaveMsg('Diagnostic enregistré et ancré sur la blockchain.');
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : 'Échec');
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return <p className="text-red-700">{error}</p>;
  }
  if (!screening) {
    return <p className="text-slate-600">Chargement…</p>;
  }

  const constants = screening.simulated_constants ?? {};

  return (
    <div className="space-y-6">
      <Link to="/" className="text-sm text-teal-700 hover:underline">
        ← Retour à la liste
      </Link>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">Image rétinienne</h2>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Fond d'œil"
              className="mt-3 w-full rounded-lg border border-slate-100 object-contain"
            />
          ) : (
            <p className="mt-3 text-sm text-slate-500">Image indisponible</p>
          )}
        </div>
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">Analyse IA</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Statut</dt>
                <dd>{screening.ai_status}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Stade</dt>
                <dd>{screening.ai_stage ?? '—'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Confiance</dt>
                <dd>
                  {screening.ai_confidence != null
                    ? `${Math.round(screening.ai_confidence * 100)} %`
                    : '—'}
                </dd>
              </div>
              {screening.refer_to_doctor != null && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Orienter vers médecin</dt>
                  <dd>{screening.refer_to_doctor ? 'Oui' : 'Non'}</dd>
                </div>
              )}
            </dl>
            {screening.ai_patient_message && (
              <p className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">
                {screening.ai_patient_message}
              </p>
            )}
            {screening.recommendations.length > 0 && (
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
                {screening.recommendations.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Constantes simulées</h2>
              <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-medium text-amber-900">
                Simulation pédagogique
              </span>
            </div>
            {Object.keys(constants).length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">Non fournies.</p>
            ) : (
              <table className="mt-3 w-full text-sm">
                <tbody>
                  {Object.entries(constants).map(([key, val]) => (
                    <tr key={key} className="border-t border-amber-100">
                      <td className="py-2 pr-4 text-slate-600">
                        {CONSTANTS_LABELS[key] ?? key}
                      </td>
                      <td className="py-2 font-medium">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <form
            onSubmit={submitDiagnosis}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <h2 className="font-semibold">Validation médecin</h2>
            <p className="mt-1 text-xs text-slate-500">
              Statut actuel : {screening.diagnosis_status}
              {screening.blockchain_status
                ? ` · blockchain ${screening.blockchain_status}`
                : ''}
            </p>
            <label className="mt-4 block text-sm font-medium">
              Stade diagnostic
              <select
                required
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="">Choisir…</option>
                {STAGE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-3 block text-sm font-medium">
              Note
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {saving ? 'Enregistrement…' : 'Valider le diagnostic'}
            </button>
            {saveMsg && (
              <p className="mt-3 text-sm text-slate-700">{saveMsg}</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}