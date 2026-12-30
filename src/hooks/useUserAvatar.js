import { useState, useEffect, useCallback } from 'react';
import { getDocument, setDocument, updateDocument } from '@/lib/firestore';
import { compressImageToDataUrl } from '@/lib/imageUtils';

const COL_PROFILES = 'user_profiles';

/**
 * useUserAvatar
 *
 * Hook untuk membaca & mengganti foto profil akun apa pun
 * (superadmin, ketua_umum, sekretaris, anggota_pmv).
 * Foto disimpan sebagai data URL terkompresi di `user_profiles/{uid}`
 * dan opsional disinkronkan ke `members/{uid}` jika diminta.
 */
export function useUserAvatar(uid, initialPhotoURL = '', { syncMembers = false } = {}) {
  const [photoURL, setPhotoURL]   = useState(initialPhotoURL || '');
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    setPhotoURL(initialPhotoURL || '');
  }, [initialPhotoURL]);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    getDocument(COL_PROFILES, uid).then((doc) => {
      if (!active) return;
      if (doc && typeof doc.photoURL === 'string') {
        setPhotoURL(doc.photoURL);
      }
    });
    return () => { active = false; };
  }, [uid]);

  const uploadAvatar = useCallback(async (file) => {
    if (!uid) return { success: false, message: 'Sesi login tidak valid.' };
    setError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 256, 0.82);
      const res = await setDocument(COL_PROFILES, uid, { photoURL: dataUrl });
      if (!res.success) {
        setError(res.message || 'Gagal menyimpan foto profil.');
        setUploading(false);
        return res;
      }
      if (syncMembers) {
        await updateDocument('members', uid, { photoURL: dataUrl });
      }
      setPhotoURL(dataUrl);
      setUploading(false);
      return { success: true, photoURL: dataUrl };
    } catch (err) {
      const msg = err?.message || 'Gagal memproses foto profil.';
      setError(msg);
      setUploading(false);
      return { success: false, message: msg };
    }
  }, [uid, syncMembers]);

  const removeAvatar = useCallback(async () => {
    if (!uid) return { success: false, message: 'Sesi login tidak valid.' };
    setError('');
    setUploading(true);
    const res = await setDocument(COL_PROFILES, uid, { photoURL: '' });
    if (!res.success) {
      setError(res.message || 'Gagal menghapus foto profil.');
      setUploading(false);
      return res;
    }
    if (syncMembers) {
      await updateDocument('members', uid, { photoURL: '' });
    }
    setPhotoURL('');
    setUploading(false);
    return { success: true };
  }, [uid, syncMembers]);

  return { photoURL, uploading, error, setError, uploadAvatar, removeAvatar };
}
