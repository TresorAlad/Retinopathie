import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { apiRequest, fetchImageBlob } from '../api/client';
import { CONSTANTS_LABELS, STAGE_OPTIONS, type Screening } from '../types';

export function ScreeningDetailPage() {
  const { id } = useParams();
  const screeningId = Number(id);
  const validId = Number.isFinite(screeningId) && screeningId > 0;
  const [screening, setScreening] = useState<Screening | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const imageUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!validId) {
      setError('Identifiant de dépistage invalide.');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await apiRequest<Screening>(
          `/api/v1/screenings/${screeningId}`,
        );
        if (cancelled) return;
        setScreening({
          ...data,
          recommendations: data.recommendations ?? [],
          simulated_constants: data.simulated_constants ?? null,
        });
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
  }, [screeningId, validId]);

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
      setSaveMsg('Diagnostic enregistré.');
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : 'Échec');
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-200 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]">
        {error}
      </p>
    );
  }
  if (!screening) {
    return <LoadingState label="Chargement du dossier…" />;
  }

  const constants = screening.simulated_constants ?? {};
  const recommendations = screening.recommendations ?? [];

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-accent)] transition-colors hover:text-[var(--color-accent-hover)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Retour aux dépistages
      </Link>

      <PageHeader
        title={`Dépistage #${screening.id}`}
        description={`Patient ${screening.patient_id} · ${new Date(screening.created_at).toLocaleString('fr-FR')}`}
        action={
          <StatusBadge
            label={screening.diagnosis_status.replace('_', ' ')}
            variant={
              screening.diagnosis_status === 'reviewed'
                ? 'reviewed'
                : 'pending_review'
            }
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          className="card-pro animate-fade-up overflow-hidden p-5"
          style={{ animationDelay: '40ms' }}
        >
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">
            Imagerie rétinienne
          </h2>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Fond d'œil"
              className="mt-4 w-full rounded-lg bg-slate-900/5 object-contain ring-1 ring-[var(--color-border)] transition-opacity duration-500"
            />
          ) : (
            <div className="skeleton mt-4 aspect-[4/3] w-full" />
          )}
        </section>

        <div className="space-y-5">
          <section
            className="card-pro animate-fade-up p-5"
            style={{ animationDelay: '80ms' }}
          >
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Synthèse IA
            </h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <DetailRow label="Statut" value={screening.ai_status} />
              <DetailRow
                label="Stade"
                value={
                  screening.ai_stage_label ??
                  screening.ai_stage ??
                  '—'
                }
              />
              <DetailRow
                label="Confiance IA"
                value={
                  screening.ai_confidence != null
                    ? `${Math.round(screening.ai_confidence * 100)} %`
                    : '—'
                }
              />
              {screening.refer_to_doctor != null && (
                <DetailRow
                  label="Orientation"
                  value={screening.refer_to_doctor ? 'Recommandée' : 'Non'}
                />
              )}
            </dl>
            {screening.ai_patient_message && (
              <p className="mt-4 rounded-lg border border-cyan-100 bg-[var(--color-accent-soft)] p-4 text-sm leading-relaxed text-cyan-950">
                {screening.ai_patient_message}
              </p>
            )}
            {recommendations.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-4 text-sm text-[var(--color-ink-muted)]">
                {recommendations.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="text-[var(--color-accent)]">·</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            className="animate-fade-up rounded-[var(--radius-card)] border border-amber-200/80 bg-gradient-to-br from-amber-50/90 to-white p-5"
            style={{ animationDelay: '120ms' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-amber-950">
                Mesures pédagogiques
              </h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                Simulation
              </span>
            </div>
            {recommendations.length > 0 && (
              <p className="mt-3 text-sm leading-relaxed text-amber-950/90">
                <span className="font-medium">Recommandations IA :</span>{' '}
                {recommendations.join(' · ')}
              </p>
            )}
            {Object.keys(constants).length === 0 ? (
              <p className="mt-3 text-sm text-amber-900/70">
                Mesures pédagogiques non enregistrées pour ce dossier (anciens
                imports). Les prochains scans les incluront automatiquement.
              </p>
            ) : (
              <table className="mt-4 w-full text-sm">
                <tbody>
                  {Object.entries(constants).map(([key, val]) => (
                    <tr key={key} className="border-t border-amber-100/80">
                      <td className="py-2.5 pr-4 text-amber-900/80">
                        {CONSTANTS_LABELS[key] ?? key}
                      </td>
                      <td className="py-2.5 font-medium text-amber-950">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <form
            onSubmit={submitDiagnosis}
            className="card-pro animate-fade-up p-5"
            style={{ animationDelay: '160ms' }}
          >
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Validation médicale
            </h2>
            <label className="mt-4 block text-sm font-medium text-[var(--color-ink)]">
              Stade retenu
              <select
                required
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="input-field mt-2"
              >
                <option value="">Sélectionner un stade…</option>
                {STAGE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm font-medium text-[var(--color-ink)]">
              Commentaire clinique
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="input-field mt-2 resize-y"
                placeholder="Observations, contexte de consultation…"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary mt-5 w-full sm:w-auto"
            >
              {saving ? 'Enregistrement…' : 'Enregistrer le diagnostic'}
            </button>
            {saveMsg && (
              <p
                className="mt-4 flex items-center gap-2 text-sm text-emerald-800"
                role="status"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
                {saveMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50/80 px-3 py-2">
      <dt className="text-xs text-[var(--color-ink-muted)]">{label}</dt>
      <dd className="mt-0.5 font-medium text-[var(--color-ink)]">{value}</dd>
    </div>
  );
}