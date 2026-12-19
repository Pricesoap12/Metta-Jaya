import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

/**
 * AdminRoute — protects all /admin/* routes.
 * Redirects unauthenticated visitors to /admin/login.
 */
export default function AdminRoute() {
  const { isAuthenticated } = useAdminAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace />;
}
