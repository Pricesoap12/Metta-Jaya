import { useState } from 'react';
import { Eye, EyeOff, Lock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { changeCurrentUserPassword } from '@/lib/firebase';

function PasswordInput({ value, onChange, placeholder, autoComplete, inputClass }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${inputClass} pl-10 pr-10`}
      />
      <button
        type="button"
        onClick={() => setShow((p) => !p)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition"
        aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

/**
 * Form ganti password untuk akun yang sedang login (Pengurus & Anggota PMV).
 * Tidak digunakan oleh Super Admin.
 */
export function ChangePasswordForm({ variant = 'dashboard' }) {
  const [form, setForm]       = useState({ current: '', next: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const isPortal = variant === 'portal';
  const inputClass = isPortal
    ? 'w-full bg-white/5 border border-white/10 rounded-xl py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/30 transition'
    : 'w-full bg-neutral-700/50 border border-neutral-600 rounded-lg py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition';
  const labelClass = isPortal
    ? 'block text-xs font-medium text-white/60 uppercase tracking-wider mb-1.5'
    : 'block text-xs font-medium text-neutral-300 mb-1.5';
  const btnClass = isPortal
    ? 'w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-neutral-900 font-bold text-sm hover:from-amber-400 hover:to-yellow-300 disabled:opacity-50 transition flex items-center justify-center gap-2'
    : 'px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm disabled:opacity-50 transition flex items-center justify-center gap-2';

  const set = (k) => (e) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.current || !form.next || !form.confirm) {
      setError('Semua kolom password wajib diisi.');
      return;
    }
    if (form.next.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }
    if (form.next !== form.confirm) {
      setError('Konfirmasi password baru tidak cocok.');
      return;
    }
    if (form.current === form.next) {
      setError('Password baru tidak boleh sama dengan password lama.');
      return;
    }

    setLoading(true);
    const res = await changeCurrentUserPassword(form.current, form.next);
    setLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setSuccess(res.message);
    setForm({ current: '', next: '', confirm: '' });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-xs sm:text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-400 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {success}
        </div>
      )}

      <div>
        <label className={labelClass}>Password Lama</label>
        <PasswordInput
          value={form.current}
          onChange={set('current')}
          placeholder="Masukkan password lama"
          autoComplete="current-password"
          inputClass={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Password Baru</label>
        <PasswordInput
          value={form.next}
          onChange={set('next')}
          placeholder="Minimal 6 karakter"
          autoComplete="new-password"
          inputClass={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Tulis Ulang Password Baru</label>
        <PasswordInput
          value={form.confirm}
          onChange={set('confirm')}
          placeholder="Ulangi password baru"
          autoComplete="new-password"
          inputClass={inputClass}
        />
      </div>

      <button type="submit" disabled={loading} className={btnClass}>
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
      </button>
    </form>
  );
}
