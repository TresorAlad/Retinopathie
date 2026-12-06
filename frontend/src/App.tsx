import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider, useAuth } from './auth/AuthContext';
import { Layout } from './components/Layout';
import { BlockchainPage } from './pages/BlockchainPage';
import { LoginPage } from './pages/LoginPage';
import { PatientsPage } from './pages/PatientsPage';
import { ScreeningDetailPage } from './pages/ScreeningDetailPage';
import { ScreeningsPage } from './pages/ScreeningsPage';

function Protected({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <Protected>
              <Layout />
            </Protected>
          }
        >
          <Route index element={<ScreeningsPage />} />
          <Route path="screenings/:id" element={<ScreeningDetailPage />} />
          <Route path="patients" element={<PatientsPage />} />
          <Route path="blockchain" element={<BlockchainPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}