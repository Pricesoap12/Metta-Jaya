import { useRef } from 'react';
import { Camera, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { AdminModal } from '@/pages/admin/components/AdminModal';

/**
 * Modal ganti foto profil yang bisa dipakai oleh semua role
 * (Super Admin, Ketua Umum, Sekretaris, Anggota PMV).
 */
export function AvatarPhotoModal({
  open,
  onClose,
  name = '',
  photoURL = '',
  uploading = false,
  error = '',
  onUpload,
  onRemove,
  accentClass = 'from-amber-500 to-yellow-400 text-neutral-900',
}) {
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await onUpload?.(file);
    if (fileRef.current) fileRef.current.value = '';
    if (res?.success) onClose?.();
  };

  const handleRemove = async () => {
    const res = await onRemove?.();
    if (res?.success) onClose?.();
  };

  return (
    <AdminModal open={open} onClose={onClose} title="Ganti Foto Profil" size="sm">
      <div className="flex flex-col items-center gap-5">
        <div className={`w-28 h-28 rounded-2xl overflow-hidden flex items-center justify-center bg-gradient-to-br shadow-xl ${accentClass}`}>
          {photoURL ? (
            <img src={photoURL} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span className="font-black text-4xl">
              {String(name || 'U').charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <p className="text-xs text-neutral-400 text-center">
          Pilih gambar (JPG, PNG, WebP, maks. 5 MB). Gambar akan otomatis dipotong persegi dan dikompres.
        </p>

        {error && (
          <div className="w-full flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5 text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />

        <div className="w-full flex flex-col gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            {uploading ? 'Mengunggah...' : 'Pilih Foto Baru'}
          </button>

          {photoURL && (
            <button
              type="button"
              disabled={uploading}
              onClick={handleRemove}
              className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-medium text-xs transition flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Trash2 className="w-3.5 h-3.5" /> Hapus Foto Profil
            </button>
          )}
        </div>
      </div>
    </AdminModal>
  );
}
