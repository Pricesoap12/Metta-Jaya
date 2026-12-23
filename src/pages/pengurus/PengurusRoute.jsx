import { Navigate, Outlet } from 'react-router-dom';
import { usePengurusAuth } from '@/contexts/PengurusAuthContext';

/**
 * PengurusRoute — protects all /pengurus/* routes.
 * Tunggu loading selesai sebelum redirect agar tidak
 * memaksa user login dua kali.
 */
export default function PengurusRoute() {
  const { isAuthenticated, loading } = usePengurusAuth();

  // Masih inisialisasi Firebase Auth — jangan redirect dulu
  if (loading) return null;

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/pengurus/login" replace />;
}
