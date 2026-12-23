import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

/**
 * AdminRoute — protects all /admin/* routes.
 * Tunggu loading selesai sebelum redirect agar tidak
 * memaksa user login dua kali.
 */
export default function AdminRoute() {
  const { isAuthenticated, loading } = useAdminAuth();

  // Masih inisialisasi Firebase Auth — jangan redirect dulu
  if (loading) return null;

  return isAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace />;
}
