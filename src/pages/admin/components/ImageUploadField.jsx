import { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, X, Image as ImageIcon } from 'lucide-react';
import { inputCls } from './FormField';

const MAX_LOCAL_IMAGE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB

export function ImageUploadField({ value, onChange, label = 'Gambar' }) {
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, WebP, GIF).');
      if (fileRef.current) fileRef.current.value = '';
      return;
    }

    if (file.size > MAX_LOCAL_IMAGE_BYTES) {
      setError('Ukuran gambar lokal maksimal 1.5 MB, atau gunakan URL gambar eksternal.');
      if (fileRef.current) fileRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.onerror = () => {
      setError('Gagal membaca file gambar.');
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-neutral-300">{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => { setError(''); onChange(null); }}
            className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 transition"
          >
            <X className="w-3 h-3" /> Hapus gambar
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <LinkIcon className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="url"
            className={`${inputCls} pl-8`}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => { setError(''); onChange(e.target.value || null); }}
            placeholder="https://... atau pilih file gambar"
          />
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="px-3.5 py-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-200 text-xs font-medium flex items-center justify-center gap-1.5 transition flex-shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          Pilih File
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}

      {value ? (
        <div className="relative rounded-lg overflow-hidden border border-neutral-700 bg-neutral-900/60 h-32 flex items-center justify-center">
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-neutral-700 bg-neutral-900/30 h-20 flex items-center justify-center gap-2 text-xs text-neutral-500">
          <ImageIcon className="w-4 h-4" />
          Belum ada gambar (maks. 1.5 MB atau tempel URL gambar)
        </div>
      )}
    </div>
  );
}
