import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Eye, EyeOff, Lock, Mail, Users, AlertCircle,
  CheckCircle2, LogOut, ChevronRight, Info,
  Zap, Calendar, MapPin, ClipboardCheck, Clock, ArrowLeft, KeyRound,
} from 'lucide-react';
import { useMemberAuth }              from '@/contexts/MemberAuthContext';
import { useInternalActivitiesStore } from '@/hooks/useInternalActivitiesStore';
import { sendPasswordReset }          from '@/lib/firebase';
import { ChangePasswordForm }         from '@/components/ChangePasswordForm';
import pmvmjGif from '@/assets/PMVMJ.gif';

const inputCls =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white ' +
  'placeholder-white/30 focus:outline-none focus:border-amber-400/60 focus:ring-1 ' +
  'focus:ring-amber-400/30 transition';

function Field({ label, children, error }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-white/60 uppercase tracking-wider">{label}</label>
      {children}
      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {error}
        </p>
      )}
    </div>
  );
}

function PasswordInput({ value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
      <input
        type={show ? 'text' : 'password'} value={value} onChange={onChange}
        placeholder="••••••••" autoComplete="current-password"
        className={`${inputCls} pl-10 pr-10`}
      />
      <button type="button" onClick={() => setShow((p) => !p)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition"
        aria-label={show ? 'Sembunyikan' : 'Tampilkan'}>
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

function LoginForm() {
  const { login } = useMemberAuth();
  const navigate  = useNavigate();
  const [form, setForm]               = useState({ email: '', password: '' });
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [forgotMode, setForgotMode]   = useState(false);
  const [resetEmail, setResetEmail]   = useState('');
  const [resetStatus, setResetStatus] = useState({ type: '', text: '' });
  const [resetLoading, setResetLoading] = useState(false);

  const set = (k) => (e) => { setForm((p) => ({ ...p, [k]: e.target.value })); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('Email dan password wajib diisi.'); return; }
    setLoading(true);
    const result = await login(form);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.message);
    }
  };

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

  if (forgotMode) {
    return (
      <form onSubmit={handleResetSubmit} className="space-y-4">
        <div className="text-center mb-1">
          <h2 className="text-sm font-bold text-white">Lupa Password</h2>
          <p className="text-xs text-white/45 mt-1">
            Masukkan email kamu untuk menerima link reset password.
          </p>
        </div>
        {resetStatus.text && (
          <div className={`flex items-start gap-2 rounded-xl px-4 py-3 text-xs border ${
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
        <Field label="Email">
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input type="email" value={resetEmail}
              onChange={(e) => { setResetEmail(e.target.value); setResetStatus({ type: '', text: '' }); }}
              placeholder="email@kamu.com" autoComplete="email"
              className={`${inputCls} pl-10`} />
          </div>
        </Field>
        <button type="submit" disabled={resetLoading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-neutral-900 font-bold text-sm hover:from-amber-400 hover:to-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2">
          {resetLoading ? (
            <><div className="w-4 h-4 border-2 border-neutral-900/20 border-t-neutral-900 rounded-full animate-spin" /> Mengirim...</>
          ) : 'Kirim Email Reset'}
        </button>
        <button
          type="button"
          onClick={() => { setForgotMode(false); setResetStatus({ type: '', text: '' }); }}
          className="w-full py-2 text-xs text-white/50 hover:text-white transition flex items-center justify-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Login
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}
      <Field label="Email">
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input type="email" value={form.email} onChange={set('email')}
            placeholder="email@kamu.com" autoComplete="email"
            className={`${inputCls} pl-10`} />
        </div>
      </Field>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-white/60 uppercase tracking-wider">Password</label>
          <button
            type="button"
            onClick={() => { setForgotMode(true); setResetEmail(form.email); setError(''); }}
            className="text-xs text-amber-400 hover:text-amber-300 transition"
          >
            Lupa password?
          </button>
        </div>
        <PasswordInput value={form.password} onChange={set('password')} />
      </div>
      <button type="submit" disabled={loading}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-neutral-900 font-bold text-sm hover:from-amber-400 hover:to-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 mt-2">
        {loading ? (
          <><div className="w-4 h-4 border-2 border-neutral-900/20 border-t-neutral-900 rounded-full animate-spin" /> Memverifikasi...</>
        ) : (
          <><span>Masuk</span><ChevronRight className="w-4 h-4" /></>
        )}
      </button>
      <div className="flex items-start gap-2 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 mt-2">
        <Info className="w-3.5 h-3.5 text-white/30 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-white/40 leading-relaxed">
          Belum punya akun? Hubungi Ketua Umum atau Sekretaris PMVMJ untuk mendapatkan akses.
        </p>
      </div>
    </form>
  );
}

function AktivitasTab({ member }) {
  const {
    activities, submitAttendance, hasAttended,
    getAttendanceForActivity, getAttendanceForMember,
  } = useInternalActivitiesStore();

  const [selected, setSelected]     = useState(null);
  const [keterangan, setKeterangan] = useState('');
  const [successId, setSuccessId]   = useState(null);
  const [errorMsg, setErrorMsg]     = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openActivities = activities.filter((a) => a.status === 'open');
  const myHistory      = getAttendanceForMember(member.id);

  const handleSelectActivity = (act) => {
    setSelected(act);
    setKeterangan('');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    const result = await submitAttendance(selected.id, member, keterangan);
    setSubmitting(false);
    if (result.success) {
      setSuccessId(selected.id);
      setSelected(null);
      setKeterangan('');
      setTimeout(() => setSuccessId(null), 4000);
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Zap className="w-4 h-4 text-amber-400" />
        <h3 className="text-sm font-bold text-white">Aktivitas Internal</h3>
      </div>

      {successId && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-400 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> Kehadiran berhasil dicatat!
        </div>
      )}

      {openActivities.length === 0 ? (
        <div className="bg-white/[0.04] border border-white/10 rounded-xl p-5 text-center">
          <Calendar className="w-7 h-7 text-white/20 mx-auto mb-2" />
          <p className="text-xs text-white/40">Tidak ada aktivitas yang sedang terbuka.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-white/40">Aktivitas yang bisa kamu ikuti:</p>
          {openActivities.map((act) => {
            const attended = hasAttended(act.id, member.id);
            const attendeeCount = getAttendanceForActivity(act.id).length;
            const isFull = act.maxAttendees && attendeeCount >= act.maxAttendees;

            return (
              <div key={act.id}
                className={`bg-white/[0.04] border rounded-xl p-4 ${attended ? 'border-emerald-500/20' : 'border-white/10'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{act.title}</p>
                    <p className="text-xs text-white/40 mt-1 line-clamp-2">{act.description}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-white/30">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {act.date}
                      </span>
                      {act.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {act.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" /> {attendeeCount}/{act.maxAttendees}
                      </span>
                    </div>
                  </div>
                  {attended ? (
                    <span className="flex items-center gap-1 bg-emerald-500/15 text-emerald-400 text-xs font-medium px-2 py-1 rounded-full flex-shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Hadir
                    </span>
                  ) : isFull ? (
                    <span className="flex-shrink-0 px-2.5 py-1 rounded-full bg-neutral-700 text-neutral-300 text-xs font-medium">
                      Penuh
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSelectActivity(act)}
                      className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 text-xs font-bold transition">
                      Isi Kehadiran
                    </button>
                  )}
                </div>

                {selected?.id === act.id && (
                  <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-white/10 space-y-3">
                    {errorMsg && (
                      <p className="text-xs text-red-400">{errorMsg}</p>
                    )}
                    <div>
                      <label className="text-xs text-white/50 mb-1 block">
                        Keterangan (opsional)
                      </label>
                      <input
                        value={keterangan}
                        onChange={(e) => setKeterangan(e.target.value)}
                        placeholder="Catatan atau keterangan kehadiran..."
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-amber-400/60 transition"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setSelected(null)}
                        className="flex-1 py-2 rounded-lg border border-white/10 text-xs text-white/50 hover:text-white transition">
                        Batal
                      </button>
                      <button type="submit"
                        disabled={submitting}
                        className="flex-1 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 text-xs font-bold transition flex items-center justify-center gap-1 disabled:opacity-60">
                        {submitting
                          ? <><div className="w-3 h-3 border-2 border-neutral-900/20 border-t-neutral-900 rounded-full animate-spin" /> Menyimpan...</>
                          : <><ClipboardCheck className="w-3.5 h-3.5" /> Konfirmasi Hadir</>
                        }
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}

      {myHistory.length > 0 && (
        <div className="bg-white/[0.04] border border-white/10 rounded-xl overflow-hidden">
          <p className="text-xs font-semibold text-white/40 px-4 py-2.5 border-b border-white/5 uppercase tracking-wider">
            Riwayat Kehadiran
          </p>
          {myHistory.map((r, i) => {
            const act = activities.find((a) => a.id === r.activityId);
            return (
              <div key={r.id}
                className={`flex items-center justify-between px-4 py-2.5 text-xs ${i < myHistory.length - 1 ? 'border-b border-white/5' : ''}`}>
                <div>
                  <p className="text-white/70 font-medium">{act?.title ?? '—'}</p>
                  {r.keterangan && <p className="text-white/40 mt-0.5">{r.keterangan}</p>}
                </div>
                <span className="text-white/30 flex items-center gap-1 flex-shrink-0">
                  <Clock className="w-3 h-3" />
                  {new Date(r.submittedAt).toLocaleDateString('id-ID')}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MemberPortal() {
  const { member, logout } = useMemberAuth();
  const [tab, setTab] = useState('profil');

  const infoRows = [
    ['Email',         member?.email     ?? '—'],
    ['No. Telepon',   member?.phone     || '—'],
    ['Tanggal Lahir', member?.birthDate || '—'],
    ['Jenis Kelamin', member?.gender    || '—'],
    ['Bergabung',     member?.joinedAt  || '—'],
  ];

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-br from-amber-500/10 to-yellow-400/5 border border-amber-500/20 rounded-2xl p-5 text-center">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-500 to-yellow-400 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-amber-500/30">
          <span className="text-neutral-900 font-black text-xl">
            {member?.name?.charAt(0)?.toUpperCase()}
          </span>
        </div>
        <h2 className="text-base font-bold text-white">Halo, {member?.name}!</h2>
        <p className="text-xs text-white/50 mt-1">Portal Anggota PMV PMVMJ</p>
        <div className="mt-2 inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 text-xs font-medium px-3 py-1 rounded-full">
          <CheckCircle2 className="w-3 h-3" />
          <span className="capitalize">{member?.role?.replace('_', ' ') ?? 'Anggota PMV'}</span>
        </div>
      </div>

      <div className="flex bg-white/5 rounded-xl p-1 gap-1">
        {[
          { id: 'profil',    label: 'Profil',    icon: Users    },
          { id: 'aktivitas', label: 'Aktivitas', icon: Zap      },
          { id: 'password',  label: 'Password',  icon: KeyRound },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
              tab === id ? 'bg-amber-500 text-neutral-900 shadow-sm' : 'text-white/50 hover:text-white/80'
            }`}>
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'profil' ? (
        <div className="bg-white/[0.04] border border-white/10 rounded-xl overflow-hidden">
          {infoRows.map(([label, value], i) => (
            <div key={label}
              className={`flex items-center justify-between px-4 py-2.5 text-xs ${i < infoRows.length - 1 ? 'border-b border-white/5' : ''}`}>
              <span className="text-white/40">{label}</span>
              <span className="text-white/80 font-medium">{value}</span>
            </div>
          ))}
        </div>
      ) : tab === 'aktivitas' ? (
        <AktivitasTab member={member} />
      ) : (
        <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4">
          <ChangePasswordForm variant="portal" />
        </div>
      )}

      <div className="flex flex-col gap-2 pt-1">
        <Link to="/"
          className="w-full py-2.5 rounded-xl border border-white/10 text-sm text-white/60 hover:text-white hover:border-white/20 transition text-center">
          Kembali ke Website
        </Link>
        <button onClick={logout}
          className="w-full py-2.5 rounded-xl border border-red-500/20 text-sm text-red-400 hover:bg-red-500/10 transition flex items-center justify-center gap-2">
          <LogOut className="w-4 h-4" /> Keluar
        </button>
      </div>
    </div>
  );
}

export default function MemberLoginPage() {
  const { isLoggedIn, loading } = useMemberAuth();

  if (!loading && isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-stone-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-yellow-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />

      <div className="relative w-full max-w-sm">
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
          <div className="px-8 pt-8 pb-6 text-center border-b border-white/10">
            <img src={pmvmjGif} alt="Logo PMVMJ" className="w-14 h-14 object-contain mx-auto mb-4 rounded-xl" />
            <h1 className="text-xl font-bold text-white">PMVMJ</h1>
            <p className="text-sm text-white/40 mt-1 italic">
              &ldquo;Pikiran adalah segalanya. Apa yang kamu pikirkan, itulah kamu.&rdquo;
            </p>
          </div>
          <div className="px-8 py-7">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-amber-400/20 border-t-amber-400 rounded-full animate-spin" />
              </div>
            ) : isLoggedIn ? <MemberPortal /> : <LoginForm />}
          </div>
        </div>
        <p className="text-center mt-5">
          <Link to="/" className="text-xs text-white/30 hover:text-white/50 transition">
            ← Kembali ke Website
          </Link>
        </p>
      </div>
    </div>
  );
}
