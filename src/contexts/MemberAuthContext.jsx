import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth, createMemberAuth } from '@/lib/firebase';
import {
  getCollection,
  getDocument,
  setDocument,
  updateDocument,
  deleteDocument,
} from '@/lib/firestore';

const MemberAuthContext = createContext(null);

function stripSensitive(m) {
  const { password, ...safe } = m;
  return safe;
}

export function MemberAuthProvider({ children }) {
  const [member, setMember]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setMember(null);
        setLoading(false);
        return;
      }

      // Baca token dari cache (tidak force refresh) agar cepat
      const idTokenResult = await user.getIdTokenResult(false);
      const role = idTokenResult.claims.role ?? 'anggota_pmv';

      // Hanya anggota biasa yang masuk member context
      // (admin/pengurus punya context sendiri)
      if (role === 'superadmin' || role === 'ketua_umum' || role === 'sekretaris') {
        setMember(null);
        setLoading(false);
        return;
      }

      // Ambil data profil dari Firestore
      const profile = await getDocument('members', user.uid);
      setMember({
        id:        user.uid,
        uid:       user.uid,
        name:      profile?.name  || user.displayName || '',
        email:     user.email,
        phone:     profile?.phone     ?? '',
        birthDate: profile?.birthDate ?? '',
        gender:    profile?.gender    ?? '',
        role:      profile?.role      ?? role,
        status:    profile?.status    ?? 'active',
        joinedAt:  profile?.joinedAt  ?? '',
        loginAt:   new Date().toISOString(),
      });
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    try {
      const credential    = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const idTokenResult = await credential.user.getIdTokenResult(true);
      const role          = idTokenResult.claims.role ?? 'anggota_pmv';

      if (role === 'superadmin' || role === 'ketua_umum' || role === 'sekretaris') {
        await signOut(auth);
        return { success: false, message: 'Gunakan portal yang sesuai dengan role kamu.' };
      }

      // Cek status aktif dari Firestore
      const profile = await getDocument('members', credential.user.uid);
      if (profile?.status === 'inactive') {
        await signOut(auth);
        return { success: false, message: 'Akun kamu tidak aktif. Hubungi admin.' };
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
    setMember(null);
  }, []);

  // ── Admin CRUD anggota ─────────────────────────────────────────────────

  const addMemberByAdmin = useCallback(async ({
    name, email, password,
    phone = '', birthDate = '', gender = '',
    role = 'anggota_pmv', status = 'active',
    joinedAt = new Date().toISOString().slice(0, 10),
  }) => {
    if (!password || password.length < 6) {
      return { success: false, message: 'Password minimal 6 karakter.' };
    }

    try {
      // Gunakan secondary app agar sesi admin/pengurus tidak ter-logout
      const { uid, user, auth: secondaryAuth } = await createMemberAuth(
        email.trim().toLowerCase(),
        password
      );

      // Update display name di secondary auth
      await updateProfile(user, { displayName: name.trim() });

      // Sign out dari secondary auth lalu hapus secondary app
      await secondaryAuth.signOut();
      await secondaryAuth.app.delete();

      // Simpan profil ke Firestore dengan UID sebagai document ID
      await setDocument('members', uid, {
        name:      name.trim(),
        email:     email.trim().toLowerCase(),
        phone,
        birthDate,
        gender,
        role,
        status,
        joinedAt,
      });

      return { success: true, id: uid };
    } catch (err) {
      const msg = err.code === 'auth/email-already-in-use'
        ? 'Email sudah terdaftar.'
        : err.code === 'auth/invalid-email'
        ? 'Format email tidak valid.'
        : err.message;
      return { success: false, message: msg };
    }
  }, []);

  const updateMemberByAdmin = useCallback(async (uid, patch) => {
    // Jangan izinkan update password via Firestore
    const { password, ...safePatch } = patch;
    return updateDocument('members', uid, safePatch);
  }, []);

  const removeMemberByAdmin = useCallback(async (uid) => {
    // Hapus data Firestore (Auth user tetap ada tapi tidak bisa login ke portal)
    return deleteDocument('members', uid);
  }, []);

  const getMembers = useCallback(async () => {
    const list = await getCollection('members', 'name');
    return list.map(stripSensitive);
  }, []);

  return (
    <MemberAuthContext.Provider value={{
      member,
      isLoggedIn: !!member,
      loading,
      login,
      logout,
      addMemberByAdmin,
      updateMemberByAdmin,
      removeMemberByAdmin,
      getMembers,
    }}>
      {children}
    </MemberAuthContext.Provider>
  );
}

export function useMemberAuth() {
  const ctx = useContext(MemberAuthContext);
  if (!ctx) throw new Error('useMemberAuth must be used within MemberAuthProvider');
  return ctx;
}
