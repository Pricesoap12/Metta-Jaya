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

const PENGURUS_ROLES = ['ketua_umum', 'sekretaris', 'kerohanian'];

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

      try {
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
      } catch (err) {
        console.error('PengurusAuthContext onAuthStateChanged:', err);
        setPengurus(null);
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

      if (!PENGURUS_ROLES.includes(role)) {
        await signOut(auth);
        return { success: false, message: 'Akun ini tidak memiliki akses pengurus atau kerohanian.' };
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
  const isKerohanian = pengurus?.role === 'kerohanian';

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
    const list = await getCollection('member_requests', 'createdAt');
    return [...list].sort((a, b) => {
      const ta = a.submittedAt ? Date.parse(a.submittedAt) : (a.createdAt?.seconds ? a.createdAt.seconds * 1000 : 0);
      const tb = b.submittedAt ? Date.parse(b.submittedAt) : (b.createdAt?.seconds ? b.createdAt.seconds * 1000 : 0);
      return tb - ta;
    });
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

  const deleteRequest = useCallback(async (id) => {
    return deleteDocument('member_requests', id);
  }, []);

  const clearRequestHistory = useCallback(async (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return { success: true, deleted: 0 };
    const results = await Promise.all(ids.map((id) => deleteDocument('member_requests', id)));
    const failed  = results.filter((r) => !r.success);
    if (failed.length > 0) {
      return {
        success: false,
        message: failed[0].message || `Gagal menghapus ${failed.length} riwayat permohonan.`,
      };
    }
    return { success: true, deleted: ids.length };
  }, []);

  return (
    <PengurusAuthContext.Provider value={{
      pengurus,
      isAuthenticated: !!pengurus,
      isKetua,
      isSekretaris,
      isKerohanian,
      loading,
      login,
      logout,
      submitRequest,
      getRequests,
      approveRequest,
      rejectRequest,
      deleteRequest,
      clearRequestHistory,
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
