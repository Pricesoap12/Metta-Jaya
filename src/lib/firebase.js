/**
 * firebase.js — Inisialisasi Firebase untuk PMVMJ Website
 */

import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getFirestore }                      from 'firebase/firestore';
import { getAuth }                           from 'firebase/auth';

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

// App utama — untuk auth sesi aktif
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db   = getFirestore(app);
export const auth = getAuth(app);
export default app;

/**
 * createMemberAuth
 *
 * Secondary Firebase App untuk membuat akun anggota baru tanpa
 * mengganggu sesi admin/pengurus yang sedang aktif.
 *
 * Mengembalikan { uid, user, cleanup }
 * — panggil cleanup() setelah selesai untuk hapus secondary app.
 */
export async function createMemberAuth(email, password) {
  const { initializeApp: initSecondary }                      = await import('firebase/app');
  const { getAuth: getSecondaryAuth,
          createUserWithEmailAndPassword }                    = await import('firebase/auth');

  const secondaryApp  = initSecondary(firebaseConfig, `secondary-${Date.now()}`);
  const secondaryAuth = getSecondaryAuth(secondaryApp);

  const cleanup = async () => {
    try {
      await secondaryAuth.signOut();
    } catch {}
    try {
      await deleteApp(secondaryApp);
    } catch {}
  };

  try {
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    return {
      uid:     credential.user.uid,
      user:    credential.user,
      cleanup,
    };
  } catch (err) {
    await cleanup();
    throw err;
  }
}
