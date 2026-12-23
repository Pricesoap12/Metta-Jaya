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
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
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

/**
 * sendPasswordReset
 *
 * Mengirim email reset password melalui Firebase Authentication.
 */
export async function sendPasswordReset(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) {
    return { success: false, message: 'Email wajib diisi.' };
  }
  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return {
      success: true,
      message: 'Email reset password telah dikirim. Silakan periksa kotak masuk atau folder spam kamu.',
    };
  } catch (err) {
    const msg = err.code === 'auth/invalid-email'
      ? 'Format email tidak valid.'
      : err.code === 'auth/user-not-found'
      ? 'Email tidak terdaftar.'
      : err.code === 'auth/too-many-requests'
      ? 'Terlalu banyak percobaan. Silakan coba beberapa saat lagi.'
      : 'Gagal mengirim email reset password. Periksa koneksi internet kamu.';
    return { success: false, message: msg };
  }
}

/**
 * changeCurrentUserPassword
 *
 * Mengganti password akun yang sedang login dengan re-autentikasi password lama.
 */
export async function changeCurrentUserPassword(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    return { success: false, message: 'Sesi login tidak valid. Silakan login ulang.' };
  }
  if (!currentPassword) {
    return { success: false, message: 'Password lama wajib diisi.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { success: false, message: 'Password baru minimal 6 karakter.' };
  }
  if (currentPassword === newPassword) {
    return { success: false, message: 'Password baru tidak boleh sama dengan password lama.' };
  }

  try {
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
    return { success: true, message: 'Password berhasil diperbarui.' };
  } catch (err) {
    const msg = (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')
      ? 'Password lama tidak sesuai.'
      : err.code === 'auth/weak-password'
      ? 'Password baru terlalu lemah, minimal 6 karakter.'
      : err.code === 'auth/requires-recent-login'
      ? 'Sesi terlalu lama. Silakan logout dan login ulang terlebih dahulu.'
      : err.code === 'auth/too-many-requests'
      ? 'Terlalu banyak percobaan. Coba lagi nanti.'
      : 'Gagal mengganti password. Periksa koneksi internet kamu.';
    return { success: false, message: msg };
  }
}
