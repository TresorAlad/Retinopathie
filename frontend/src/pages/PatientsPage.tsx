import { FormEvent, useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';

import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { apiRequest } from '../api/client';
import type { Patient } from '../types';

export function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [patientCode, setPatientCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [creating, setCreating] = useState(false);

  async function load() {
    const data = await apiRequest<Patient[]>('/api/v1/patients?skip=0&limit=100');
    setPatients(data);
  }

  useEffect(() => {
    load()
      .catch((e) => setError(e instanceof Error ? e.message : 'Erreur'))
      .finally(() => setLoading(false));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await apiRequest<Patient>('/api/v1/patients', {
        method: 'POST',
        body: JSON.stringify({
          patient_code: patientCode.trim(),
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          birth_date: birthDate || null,
        }),
      });
      setPatientCode('');
      setFirstName('');
      setLastName('');
      setBirthDate('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return <LoadingState label="Chargement des patients…" />;
  }

  return (
    <div>
      <PageHeader
        title="Patients"
        description="Créez un dossier ou consultez les identifiants déjà enregistrés."
      />

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]">
          {error}
        </p>
      )}

      <form
        onSubmit={onCreate}
        className="card-pro animate-fade-up mb-8 grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-6"
        style={{ animationDelay: '50ms' }}
      >
        <input
          required
          placeholder="Code patient"
          value={patientCode}
          onChange={(e) => setPatientCode(e.target.value)}
          className="input-field text-sm lg:col-span-1"
        />
        <input
          required
          placeholder="Prénom"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="input-field text-sm"
        />
        <input
          required
          placeholder="Nom"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="input-field text-sm"
        />
        <input
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          className="input-field text-sm"
          aria-label="Date de naissance"
        />
        <button
          type="submit"
          disabled={creating}
          className="btn-primary py-2.5 text-sm sm:col-span-2 lg:col-span-2"
        >
          <UserPlus className="h-4 w-4" aria-hidden />
          {creating ? 'Enregistrement…' : 'Ajouter le patient'}
        </button>
      </form>

      <ul
        className="card-pro animate-fade-up divide-y divide-[var(--color-border)] overflow-hidden"
        style={{ animationDelay: '100ms' }}
      >
        {patients.map((p, i) => (
          <li
            key={p.id}
            className="table-row-interactive flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm"
            style={{ animationDelay: `${120 + i * 35}ms` }}
          >
            <div>
              <p className="font-semibold text-[var(--color-ink)]">
                {p.last_name.toUpperCase()} {p.first_name}
              </p>
              {p.birth_date && (
                <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                  Né(e) le{' '}
                  {new Date(p.birth_date).toLocaleDateString('fr-FR')}
                </p>
              )}
            </div>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-[var(--color-ink-muted)]">
              {p.patient_code}
            </span>
          </li>
        ))}
        {patients.length === 0 && (
          <li className="px-5 py-14 text-center text-sm text-[var(--color-ink-muted)]">
            Aucun patient enregistré. Utilisez le formulaire ci-dessus.
          </li>
        )}
      </ul>
    </div>
  );
}