import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  addDocument,
  getCollection,
  updateDocument,
  deleteDocument,
} from '@/lib/firestore';

const PENGURUS_ROLES = ['ketua_umum', 'sekretaris'];

const PengurusAuthContext = createContext(null);

export function PengurusAuthProvider({ children }) {
  const [pengurus, setPengurus] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setPengurus(null);
        setLoading(false);
        return;
      }

      // Baca token dari cache (tidak force refresh) agar cepat
      const idTokenResult = await user.getIdTokenResult(false);
      const role = idTokenResult.claims.role ?? '';

      if (!PENGURUS_ROLES.includes(role)) {
        setPengurus(null);
      } else {
        setPengurus({
          uid:     user.uid,
          email:   user.email,
          name:    user.displayName || role,
          role,
          avatar:  user.displayName?.charAt(0)?.toUpperCase() ?? 'P',
          loginAt: new Date().toISOString(),
        });
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const credential    = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const idTokenResult = await credential.user.getIdTokenResult(true);
      const role          = idTokenResult.claims.role ?? '';

      if (!PENGURUS_ROLES.includes(role)) {
        await signOut(auth);
        return { success: false, message: 'Akun ini tidak memiliki akses pengurus.' };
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
    setPengurus(null);
  }, []);

  const isKetua      = pengurus?.role === 'ketua_umum';
  const isSekretaris = pengurus?.role === 'sekretaris';

  // ── Member requests (pengajuan anggota) ────────────────────────────────
  const submitRequest = useCallback(async (req) => {
    return addDocument('member_requests', {
      type:        req.type,
      memberData:  req.memberData  ?? null,
      memberId:    req.memberId    ?? null,
      memberName:  req.memberName  ?? '',
      reason:      req.reason      ?? '',
      status:      'pending',
      submittedBy: pengurus?.role ?? 'sekretaris',
      submittedAt: new Date().toISOString(), // Bug Fix #4: tambah submittedAt
      reviewedAt:  null,
      reviewNote:  '',
    });
  }, [pengurus]);

  const getRequests = useCallback(async () => {
    return getCollection('member_requests', 'createdAt');
  }, []);

  const approveRequest = useCallback(async (id) => {
    return updateDocument('member_requests', id, {
      status:     'approved',
      reviewedAt: new Date().toISOString(),
    });
  }, []);

  const rejectRequest = useCallback(async (id, note = '') => {
    return updateDocument('member_requests', id, {
      status:     'rejected',
      reviewedAt: new Date().toISOString(),
      reviewNote: note,
    });
  }, []);

  return (
    <PengurusAuthContext.Provider value={{
      pengurus,
      isAuthenticated: !!pengurus,
      isKetua,
      isSekretaris,
      loading,
      login,
      logout,
      submitRequest,
      getRequests,
      approveRequest,
      rejectRequest,
    }}>
      {children}
    </PengurusAuthContext.Provider>
  );
}

export function usePengurusAuth() {
  const ctx = useContext(PengurusAuthContext);
  if (!ctx) throw new Error('usePengurusAuth must be used within PengurusAuthProvider');
  return ctx;
}
