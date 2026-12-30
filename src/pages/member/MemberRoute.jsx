import { Navigate, Outlet } from 'react-router-dom';
import { useMemberAuth } from '@/contexts/MemberAuthContext';

/**
 * MemberRoute — melindungi semua route /dashboard untuk Anggota PMV.
 */
export default function MemberRoute() {
  const { isLoggedIn, loading } = useMemberAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center">
        <div className="w-7 h-7 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
}
