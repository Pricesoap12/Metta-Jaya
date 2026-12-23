/**
 * firebase.js — Inisialisasi Firebase untuk PMVMJ Website
 *
 * Semua nilai config diambil dari environment variables (VITE_FIREBASE_*)
 * yang di-inject saat build (GitHub Actions) atau dari .env.local (development).
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore }                   from 'firebase/firestore';
import { getAuth }                        from 'firebase/auth';

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

// App utama — untuk auth sesi aktif (admin/pengurus/member yang sedang login)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db   = getFirestore(app);
export const auth = getAuth(app);
export default app;

/**
 * createMemberAuth
 *
 * Membuat Firebase Auth instance TERPISAH (secondary app) khusus untuk
 * mendaftarkan akun anggota baru. Ini mencegah sesi admin/pengurus yang
 * sedang aktif ter-logout saat createUserWithEmailAndPassword dipanggil,
 * karena Firebase Auth selalu auto-sign-in akun yang baru dibuat.
 *
 * Secondary app di-dispose setelah dipakai agar tidak leak memory.
 */
export async function createMemberAuth(email, password) {
  const { initializeApp: initSecondary }          = await import('firebase/app');
  const { getAuth: getSecondaryAuth,
          createUserWithEmailAndPassword,
          updateProfile }                         = await import('firebase/auth');

  // Buat secondary app dengan nama unik per pemanggilan
  const secondaryApp  = initSecondary(firebaseConfig, `secondary-${Date.now()}`);
  const secondaryAuth = getSecondaryAuth(secondaryApp);

  try {
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    return { success: true, uid: credential.user.uid, user: credential.user, auth: secondaryAuth };
  } catch (err) {
    // Cleanup secondary app jika gagal
    await secondaryApp.delete();
    throw err;
  }
}
