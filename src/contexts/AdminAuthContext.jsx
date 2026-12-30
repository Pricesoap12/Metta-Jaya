import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdmin(null);
        setLoading(false);
        return;
      }

      try {
        // Baca token dari cache (tidak force refresh) agar cepat
        const idTokenResult = await user.getIdTokenResult(false);
        const role = idTokenResult.claims.role ?? '';

        if (role !== 'superadmin') {
          setAdmin(null);
        } else {
          setAdmin({
            uid:     user.uid,
            email:   user.email,
            name:    user.displayName || 'Super Admin',
            role,
            loginAt: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error('AdminAuthContext onAuthStateChanged:', err);
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const credential    = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const idTokenResult = await credential.user.getIdTokenResult(true);
      const role          = idTokenResult.claims.role ?? '';

      if (role !== 'superadmin') {
        await signOut(auth);
        return { success: false, message: 'Akun ini tidak memiliki akses admin.' };
      }
      return { success: true };
    } catch (err) {
      const msg = err.code === 'auth/invalid-credential'
        ? 'Email atau password salah.'
        : err.code === 'auth/too-many-requests'
        ? 'Terlalu banyak percobaan login. Coba lagi nanti.'
        : 'Gagal login. Periksa koneksi internet kamu.';
      return { success: false, message: msg };
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, isAuthenticated: !!admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
