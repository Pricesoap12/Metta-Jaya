import { Navigate, Outlet } from 'react-router-dom';
import { usePengurusAuth } from '@/contexts/PengurusAuthContext';

export default function PengurusRoute() {
  const { isAuthenticated } = usePengurusAuth();
  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/pengurus/login" replace />;
}
