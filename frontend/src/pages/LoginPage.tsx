import { FormEvent, useState } from 'react';
import { Eye } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const sessionExpired =
    (location.state as { reason?: string } | null)?.reason ===
    'session_expired';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Impossible de joindre le serveur. Vérifiez que l’API tourne.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <aside
        className="relative hidden w-[42%] flex-col justify-between overflow-hidden bg-[#0c1222] p-10 text-white lg:flex"
        aria-hidden
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, rgb(14 116 144 / 0.45), transparent 45%), radial-gradient(circle at 80% 70%, rgb(6 78 59 / 0.25), transparent 50%)',
          }}
        />
        <div className="relative animate-fade-in">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-600/90 shadow-lg">
            <Eye className="h-6 w-6" />
          </div>
          <h2 className="max-w-sm text-3xl font-semibold leading-snug tracking-tight">
            Validation des dépistages rétiniens
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
            Consultez les examens transmis par l’équipe terrain, validez le
            diagnostic et suivez l’historique patient.
          </p>
        </div>
        <p className="relative text-xs text-slate-500">
          Outil pédagogique — ne remplace pas un dispositif médical certifié.
        </p>
      </aside>

      <form
        onSubmit={onSubmit}
        className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-16"
      >
        <div className="animate-fade-up mx-auto w-full max-w-md">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
            Connexion
          </h1>
          <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
            Identifiants fournis par l’administrateur de la plateforme.
          </p>

          {sessionExpired && !error && (
            <p
              className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              role="status"
            >
              Votre session a expiré ou n’est plus valide. Reconnectez-vous.
            </p>
          )}

          {error && (
            <p
              className="mt-5 rounded-lg border border-red-200 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]"
              role="alert"
            >
              {error}
            </p>
          )}

          <label className="mt-8 block text-sm font-medium text-[var(--color-ink)]">
            Adresse e-mail
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field mt-2"
              placeholder="medecin@clinique.fr"
            />
          </label>
          <label className="mt-4 block text-sm font-medium text-[var(--color-ink)]">
            Mot de passe
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field mt-2"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-8 w-full py-3"
          >
            {loading ? (
              <>
                <span
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  aria-hidden
                />
                Connexion en cours…
              </>
            ) : (
              'Accéder au tableau de bord'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}