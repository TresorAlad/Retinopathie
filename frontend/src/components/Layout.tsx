import { Link, Outlet, useLocation } from 'react-router-dom';
import { LogOut, Activity, Users, Link2 } from 'lucide-react';

import { useAuth } from '../auth/AuthContext';

const nav = [
  { to: '/', label: 'Dépistages', icon: Activity },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/blockchain', label: 'Blockchain', icon: Link2 },
];

export function Layout() {
  const { signOut } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-teal-700">
              Dépistage rétinopathie
            </p>
            <h1 className="text-lg font-semibold">Espace médecin</h1>
          </div>
          <nav className="flex items-center gap-1">
            {nav.map(({ to, label, icon: Icon }) => {
              const active =
                to === '/'
                  ? location.pathname === '/' || location.pathname.startsWith('/screenings')
                  : location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={signOut}
              className="ml-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}