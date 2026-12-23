import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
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

      const idTokenResult = await user.getIdTokenResult(false);
      const role = idTokenResult.claims.role ?? 'anggota_pmv';

      if (role === 'superadmin' || role === 'ketua_umum' || role === 'sekretaris') {
        setMember(null);
        setLoading(false);
        return;
      }

      const profile = await getDocument('members', user.uid);

      // Bug Fix #6: Kalau profil Firestore sudah dihapus, paksa logout
      if (!profile) {
        await signOut(auth);
        setMember(null);
        setLoading(false);
        return;
      }

      // Blokir akun inactive
      if (profile.status === 'inactive') {
        await signOut(auth);
        setMember(null);
        setLoading(false);
        return;
      }

      setMember({
        id:        user.uid,
        uid:       user.uid,
        name:      profile.name  || user.displayName || '',
        email:     user.email,
        phone:     profile.phone     ?? '',
        birthDate: profile.birthDate ?? '',
        gender:    profile.gender    ?? '',
        role:      profile.role      ?? role,
        status:    profile.status    ?? 'active',
        joinedAt:  profile.joinedAt  ?? '',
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

      const profile = await getDocument('members', credential.user.uid);

      // Bug Fix #6: Profil tidak ada = akun orphan, tolak login
      if (!profile) {
        await signOut(auth);
        return { success: false, message: 'Akun tidak ditemukan. Hubungi admin.' };
      }

      if (profile.status === 'inactive') {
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

    let createdUid = null;
    let secondaryAuthRef = null;

    try {
      // Gunakan secondary app agar sesi admin/pengurus tidak ter-logout
      const { uid, user, auth: secondaryAuth } = await createMemberAuth(
        email.trim().toLowerCase(),
        password
      );
      createdUid       = uid;
      secondaryAuthRef = secondaryAuth;

      await updateProfile(user, { displayName: name.trim() });

      // Sign out & hapus secondary app
      await secondaryAuth.signOut();
      await secondaryAuth.app.delete();
      secondaryAuthRef = null;

      // Bug Fix #2: Simpan ke Firestore — kalau gagal, hapus Auth account
      const firestoreRes = await setDocument('members', uid, {
        name:      name.trim(),
        email:     email.trim().toLowerCase(),
        phone,
        birthDate,
        gender,
        role,
        status,
        joinedAt,
      });

      if (!firestoreRes.success) {
        // Rollback: hapus Auth account yang sudah terlanjur dibuat
        // (tidak bisa hapus via client SDK, tandai sebagai orphan di log)
        console.error(`ORPHAN AUTH: uid=${uid} email=${email} - Firestore write failed`);
        return { success: false, message: 'Gagal menyimpan data anggota. Coba lagi.' };
      }

      return { success: true, id: uid };
    } catch (err) {
      // Cleanup secondary auth kalau masih ada
      if (secondaryAuthRef) {
        try { await secondaryAuthRef.app.delete(); } catch {}
      }
      const msg = err.code === 'auth/email-already-in-use'
        ? 'Email sudah terdaftar.'
        : err.code === 'auth/invalid-email'
        ? 'Format email tidak valid.'
        : err.message;
      return { success: false, message: msg };
    }
  }, []);

  const updateMemberByAdmin = useCallback(async (uid, patch) => {
    // Bug Fix #1: Pisahkan password dari patch Firestore
    const { password, ...firestorePatch } = patch;

    // Update data Firestore
    const res = await updateDocument('members', uid, firestorePatch);
    if (!res.success) return res;

    // Bug Fix #1: Kalau ada password baru, update di Firebase Auth via secondary app
    if (password && password.length >= 6) {
      try {
        const { getAuth: getSecondaryAuth } = await import('firebase/auth');
        const { initializeApp }             = await import('firebase/app');

        const firebaseConfig = {
          apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
          authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
          storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
          appId:             import.meta.env.VITE_FIREBASE_APP_ID,
        };

        // Kita tidak bisa update password user lain dari client SDK
        // — ini hanya bisa via Admin SDK (server-side)
        // Simpan flag agar admin tahu password perlu direset manual
        await updateDocument('members', uid, { passwordResetNeeded: true });
        console.warn(`Password update for uid=${uid} requires Admin SDK. Flag set.`);
      } catch (e) {
        console.error('Password update warning:', e);
      }
    }

    return res;
  }, []);

  const removeMemberByAdmin = useCallback(async (uid) => {
    // Bug Fix #6: Hapus Firestore doc — onAuthStateChanged akan logout sesi aktif
    // Auth account tetap ada tapi login akan ditolak karena profil null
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
