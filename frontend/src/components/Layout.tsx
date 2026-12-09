import { Link, Outlet, useLocation } from 'react-router-dom';
import { Activity, LogOut, Users, Eye } from 'lucide-react';

import { useAuth } from '../auth/AuthContext';

const nav = [
  { to: '/', label: 'Dépistages', icon: Activity },
  { to: '/patients', label: 'Patients', icon: Users },
];

export function Layout() {
  const { signOut } = useAuth();
  const location = useLocation();

  function isActive(to: string) {
    if (to === '/') {
      return (
        location.pathname === '/' || location.pathname.startsWith('/screenings')
      );
    }
    return location.pathname.startsWith(to);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white shadow-md shadow-cyan-900/20"
              aria-hidden
            >
              <Eye className="h-5 w-5" strokeWidth={2.25} />
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--color-accent)]">
                Dépistage rétinopathie
              </p>
              <h1 className="text-base font-semibold leading-tight text-[var(--color-ink)]">
                Console médecin
              </h1>
            </div>
          </div>
          <nav className="flex items-center gap-0.5">
            {nav.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="nav-link"
                data-active={isActive(to)}
              >
                <Icon className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={signOut}
              className="nav-link ml-1 text-[var(--color-ink-muted)]"
              data-active={false}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 lg:px-6">
        <div className="animate-fade-up">
          <Outlet />
        </div>
      </main>
    </div>
  );
}