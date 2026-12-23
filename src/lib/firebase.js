/**
 * firebase.js — Inisialisasi Firebase untuk PMVMJ Website
 */

import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getFirestore }                      from 'firebase/firestore';
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as fbSignOut,
} from 'firebase/auth';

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
 * createMemberAccount
 *
 * Membuat akun Firebase Auth anggota baru menggunakan secondary app
 * sehingga sesi admin/pengurus yang sedang aktif tidak ter-logout.
 *
 * Firebase selalu auto sign-in akun yang baru dibuat via
 * createUserWithEmailAndPassword — secondary app mencegah hal ini
 * menimpa sesi utama.
 *
 * @returns {{ uid: string }} UID akun yang baru dibuat
 * @throws jika email sudah terdaftar atau format tidak valid
 */
export async function createMemberAccount(email, password, displayName) {
  // Buat secondary app dengan nama unik
  const secondaryAppName = `member-create-${Date.now()}`;
  const secondaryApp     = initializeApp(firebaseConfig, secondaryAppName);
  const secondaryAuth    = getAuth(secondaryApp);

  try {
    // Buat akun di secondary app — tidak mempengaruhi sesi utama
    const credential = await createUserWithEmailAndPassword(
      secondaryAuth,
      email.trim().toLowerCase(),
      password
    );

    // Set display name
    if (displayName) {
      await updateProfile(credential.user, { displayName: displayName.trim() });
    }

    const uid = credential.user.uid;

    // Sign out dari secondary auth
    await fbSignOut(secondaryAuth);

    return { uid };
  } finally {
    // Selalu hapus secondary app, baik sukses maupun gagal
    // deleteApp mengembalikan Promise — tunggu selesai
    await deleteApp(secondaryApp).catch(() => {});
  }
}
