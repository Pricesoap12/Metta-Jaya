import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, createMemberAccount } from '@/lib/firebase';
import {
  getCollectionResult,
  getDocument,
  setDocument,
  updateDocument,
  deleteDocument,
  subscribeCollection,
} from '@/lib/firestore';

const MemberAuthContext = createContext(null);

function stripSensitive(m) {
  if (!m || !('password' in m)) return m;
  const copy = { ...m };
  delete copy.password;
  return copy;
}

function sortMembersByName(list) {
  return [...list].sort((a, b) =>
    String(a.name ?? '').localeCompare(String(b.name ?? ''), 'id', { sensitivity: 'base' })
  );
}

function formatMembersError(err) {
  const code = err?.code || '';
  if (code === 'permission-denied') {
    return 'Akses daftar anggota ditolak oleh Firestore Security Rules. Pastikan role superadmin, ketua_umum, sekretaris, dan kerohanian memiliki izin read pada koleksi "members", lalu logout dan login ulang.';
  }
  return err?.message || 'Gagal memuat daftar anggota.';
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

      try {
        const idTokenResult = await user.getIdTokenResult(false);
        const role = idTokenResult.claims.role ?? 'anggota_pmv';

        if (role === 'superadmin' || role === 'ketua_umum' || role === 'sekretaris' || role === 'kerohanian') {
          setMember(null);
          return;
        }

        const profile = await getDocument('members', user.uid);

        // Bug Fix #6: Kalau profil Firestore sudah dihapus, paksa logout
        if (!profile) {
          await signOut(auth);
          setMember(null);
          return;
        }

        // Blokir akun inactive
        if (profile.status === 'inactive') {
          await signOut(auth);
          setMember(null);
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
          photoURL:  profile.photoURL  ?? '',
          role:      profile.role      ?? role,
          status:    profile.status    ?? 'active',
          joinedAt:  profile.joinedAt  ?? '',
          loginAt:   new Date().toISOString(),
        });
      } catch (err) {
        console.error('MemberAuthContext onAuthStateChanged:', err);
        setMember(null);
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    try {
      const credential    = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const idTokenResult = await credential.user.getIdTokenResult(true);
      const role          = idTokenResult.claims.role ?? 'anggota_pmv';

      if (role === 'superadmin' || role === 'ketua_umum' || role === 'sekretaris' || role === 'kerohanian') {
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

    const normalizedEmail = email.trim().toLowerCase();

    // Cek duplikasi email di koleksi members sebelum membuat akun Auth
    const existingRes = await getCollectionResult('members');
    if (existingRes.success) {
      const duplicate = existingRes.data.some(
        (m) => String(m.email ?? '').trim().toLowerCase() === normalizedEmail
      );
      if (duplicate) {
        return {
          success: false,
          message: `Email "${normalizedEmail}" sudah terdaftar di database.`,
        };
      }
    }

    try {
      // Buat akun Firebase Auth via secondary app
      // (tidak mengganggu sesi admin/pengurus yang sedang aktif)
      const { uid } = await createMemberAccount(
        normalizedEmail,
        password,
        name.trim()
      );

      // Simpan profil ke Firestore
      const firestoreRes = await setDocument('members', uid, {
        name:      name.trim(),
        email:     normalizedEmail,
        phone,
        birthDate,
        gender,
        role,
        status,
        joinedAt,
      });

      if (!firestoreRes.success) {
        // Auth sudah terbuat tapi Firestore gagal — kemungkinan Security Rules
        console.error(`ORPHAN AUTH uid=${uid} email=${email}: ${firestoreRes.message}`);
        return {
          success: false,
          message: `Akun Auth berhasil dibuat (UID: ${uid}) tapi profil gagal disimpan ke database. Kemungkinan masalah Security Rules Firestore. Pesan error: ${firestoreRes.message}`,
        };
      }

      return { success: true, id: uid };
    } catch (err) {
      const msg = err.code === 'auth/email-already-in-use'
        ? 'Email sudah terdaftar.'
        : err.code === 'auth/invalid-email'
        ? 'Format email tidak valid.'
        : err.code === 'auth/weak-password'
        ? 'Password terlalu lemah, minimal 6 karakter.'
        : `Gagal membuat akun: ${err.message}`;
      return { success: false, message: msg };
    }
  }, []);

  const updateMemberByAdmin = useCallback(async (uid, patch) => {
    // Pisahkan password dari patch Firestore (password user lain hanya bisa diubah via Admin SDK)
    const { password, ...firestorePatch } = patch;

    // Update data Firestore
    const res = await updateDocument('members', uid, firestorePatch);
    if (!res.success) return res;

    if (password && password.length >= 6) {
      // Simpan flag agar admin tahu password perlu direset manual / via email reset
      await updateDocument('members', uid, { passwordResetNeeded: true });
      console.warn(`Password update for uid=${uid} requires Admin SDK or user password reset.`);
    }

    return res;
  }, []);

  const updateOwnProfile = useCallback(async ({ name, phone, birthDate, gender, photoURL }) => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      return { success: false, message: 'Sesi login tidak valid. Silakan login ulang.' };
    }
    const cleanPatch = {
      name:      String(name ?? '').trim(),
      phone:     String(phone ?? '').trim(),
      birthDate: String(birthDate ?? '').trim(),
      gender:    String(gender ?? '').trim(),
    };
    if (photoURL !== undefined) {
      cleanPatch.photoURL = String(photoURL ?? '');
    }
    if (!cleanPatch.name) {
      return { success: false, message: 'Nama lengkap wajib diisi.' };
    }
    const res = await updateDocument('members', uid, cleanPatch);
    if (!res.success) return res;
    setMember((prev) => (prev ? { ...prev, ...cleanPatch } : prev));
    return { success: true, message: 'Profil berhasil diperbarui.' };
  }, []);

  const removeMemberByAdmin = useCallback(async (uid) => {
    // Bug Fix #6: Hapus Firestore doc — onAuthStateChanged akan logout sesi aktif
    // Auth account tetap ada tapi login akan ditolak karena profil null
    return deleteDocument('members', uid);
  }, []);

  const getMembersResult = useCallback(async () => {
    let res = await getCollectionResult('members');
    // Jika permission-denied, coba refresh token sekali (mis. custom claim baru diupdate)
    if (!res.success && res.code === 'permission-denied' && auth.currentUser) {
      try {
        await auth.currentUser.getIdToken(true);
        res = await getCollectionResult('members');
      } catch {
        // Biarkan error asli ditampilkan
      }
    }
    if (!res.success) {
      return {
        success: false,
        code: res.code,
        message: formatMembersError(res),
        data: [],
      };
    }
    return {
      success: true,
      data: sortMembersByName(res.data.map(stripSensitive)),
    };
  }, []);

  const getMembers = useCallback(async () => {
    const res = await getMembersResult();
    return res.data;
  }, [getMembersResult]);

  const subscribeMembers = useCallback((onData, onError) => {
    let active  = true;
    let unsub   = null;
    let retried = false;

    const start = () => {
      if (!active) return;
      unsub = subscribeCollection(
        'members',
        (list) => {
          if (!active) return;
          onData(sortMembersByName(list.map(stripSensitive)));
        },
        null,
        async (err) => {
          if (!active) return;
          if (!retried && err?.code === 'permission-denied' && auth.currentUser) {
            retried = true;
            try {
              await auth.currentUser.getIdToken(true);
              if (active) {
                unsub?.();
                start();
              }
              return;
            } catch {
              // Teruskan ke handler error
            }
          }
          if (onError) onError(formatMembersError(err), err);
        }
      );
    };

    start();

    return () => {
      active = false;
      unsub?.();
    };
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
      updateOwnProfile,
      removeMemberByAdmin,
      getMembers,
      getMembersResult,
      subscribeMembers,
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
