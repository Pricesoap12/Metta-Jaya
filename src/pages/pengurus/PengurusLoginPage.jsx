import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, Users, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { usePengurusAuth } from '@/contexts/PengurusAuthContext';
import { sendPasswordReset } from '@/lib/firebase';
import pmvmjGif from '@/assets/PMVMJ.gif';

export default function PengurusLoginPage() {
  const { login } = usePengurusAuth();
  const navigate  = useNavigate();

  const [form, setForm]           = useState({ email: '', password: '' });
  const [showPw, setShowPw]       = useState(false);
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState({ type: '', text: '' });
  const [resetLoading, setResetLoading] = useState(false);

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetStatus({ type: '', text: '' });
    if (!resetEmail.trim()) {
      setResetStatus({ type: 'error', text: 'Email wajib diisi.' });
      return;
    }
    setResetLoading(true);
    const res = await sendPasswordReset(resetEmail);
    setResetLoading(false);
    setResetStatus({ type: res.success ? 'success' : 'error', text: res.message });
  };

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.success) {
      navigate('/pengurus/dashboard', { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-950 via-neutral-900 to-stone-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
      <div className="absolute top-[-15%] right-[-10%] w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] w-[300px] h-[300px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="px-8 pt-8 pb-6 text-center border-b border-white/10">
            <img src={pmvmjGif} alt="Logo PMVMJ"
              className="w-14 h-14 object-contain mx-auto mb-4 rounded-xl" />
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1 mb-3">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">Portal Pengurus</span>
            </div>
            <h1 className="text-xl font-bold text-white">PMVMJ</h1>
            <p className="text-sm text-white/40 mt-1 italic">
              &ldquo;Seribu lilin dapat dinyalakan dari satu lilin,<br />dan lilin itu tidak akan redup.&rdquo;
            </p>
          </div>

          {/* Body */}
          <div className="px-8 py-7">
            {forgotMode ? (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-base font-bold text-white">Lupa Password</h2>
                  <p className="text-xs text-white/45 mt-1">
                    Masukkan email akun pengurus. Link reset password akan dikirim ke email kamu.
                  </p>
                </div>

                {resetStatus.text && (
                  <div className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm border ${
                    resetStatus.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : 'bg-red-500/10 border-red-500/20 text-red-400'
                  }`}>
                    {resetStatus.type === 'success'
                      ? <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      : <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
                    <span>{resetStatus.text}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-white/60 uppercase tracking-wider mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => { setResetEmail(e.target.value); setResetStatus({ type: '', text: '' }); }}
                      placeholder="email@kamu.com"
                      autoComplete="email"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/25 focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                    />
                  </div>
                </div>

                <button type="submit" disabled={resetLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-white font-bold text-sm hover:from-emerald-400 hover:to-teal-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                  {resetLoading ? (
                    <><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Mengirim...</>
                  ) : 'Kirim Email Reset Password'}
                </button>

                <button
                  type="button"
                  onClick={() => { setForgotMode(false); setResetStatus({ type: '', text: '' }); }}
                  className="w-full py-2 text-xs text-white/50 hover:text-white transition flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Login
                </button>
              </form>
            ) : (
            <>
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-5 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-white/60 uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="email@kamu.com"
                    autoComplete="email"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/25 focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-white/60 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => { setForgotMode(true); setResetEmail(form.email); setError(''); }}
                    className="text-xs text-emerald-400 hover:text-emerald-300 transition"
                  >
                    Lupa password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-white/25 focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/30 transition"
                  />
                  <button type="button" onClick={() => setShowPw((p) => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-white font-bold text-sm hover:from-emerald-400 hover:to-teal-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 mt-2">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Memverifikasi...</>
                ) : 'Masuk ke Dashboard Pengurus'}
              </button>
            </form>
            </>
            )}
          </div>
        </div>

        <p className="text-center mt-5">
          <Link to="/" className="text-xs text-white/25 hover:text-white/50 transition">
            ← Kembali ke Website
          </Link>
        </p>
      </div>
    </div>
  );
}
