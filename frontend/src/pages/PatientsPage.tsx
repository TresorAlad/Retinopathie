import { FormEvent, useEffect, useState } from 'react';

import { apiRequest } from '../api/client';
import type { Patient } from '../types';

export function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string | null>(null);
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
    load().catch((e) => setError(e instanceof Error ? e.message : 'Erreur'));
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

  return (
    <div>
      <h2 className="text-xl font-semibold">Patients</h2>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

      <form
        onSubmit={onCreate}
        className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-5"
      >
        <input
          required
          placeholder="Code patient (ex. PAT-042)"
          value={patientCode}
          onChange={(e) => setPatientCode(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Prénom"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Nom"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={creating}
          className="rounded-lg bg-teal-700 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
        >
          Créer
        </button>
      </form>

      <ul className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {patients.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <span className="font-medium">
              {p.last_name.toUpperCase()} {p.first_name}
            </span>
            <span className="text-slate-500">{p.patient_code}</span>
          </li>
        ))}
        {patients.length === 0 && (
          <li className="px-4 py-8 text-center text-slate-500">Aucun patient.</li>
        )}
      </ul>
    </div>
  );
}