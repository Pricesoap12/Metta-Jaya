import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User, CalendarDays, Users, KeyRound, Zap, LogOut, Menu, X,
  ExternalLink, CheckCircle2, Calendar, MapPin, ClipboardCheck, Clock,
} from 'lucide-react';
import { useMemberAuth }              from '@/contexts/MemberAuthContext';
import { useKebaktianStore }          from '@/hooks/useKebaktianStore';
import { useInternalActivitiesStore } from '@/hooks/useInternalActivitiesStore';
import { ChangePasswordForm }         from '@/components/ChangePasswordForm';
import { KebaktianScheduleView }      from './components/KebaktianScheduleView';
import { KebaktianDutyView }          from './components/KebaktianDutyView';
import pmvmjGif from '@/assets/PMVMJ.gif';

const NAV = [
  { id: 'profil',    label: 'Profil',             icon: User         },
  { id: 'jadwal',    label: 'Jadwal Kebaktian',   icon: CalendarDays },
  { id: 'petugas',   label: 'Petugas Kebaktian',  icon: Users        },
  { id: 'aktivitas', label: 'Aktivitas Internal', icon: Zap          },
  { id: 'password',  label: 'Ganti Password',     icon: KeyRound     },
];

function ProfilPanel({ member }) {
  const infoRows = [
    ['Nama Lengkap',  member?.name      || '—'],
    ['Email',         member?.email     || '—'],
    ['No. Telepon',   member?.phone     || '—'],
    ['Tanggal Lahir', member?.birthDate || '—'],
    ['Jenis Kelamin', member?.gender    || '—'],
    ['Bergabung',     member?.joinedAt  || '—'],
    ['Status',        member?.status    || 'active'],
  ];

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Profil Anggota</h2>
        <p className="text-xs text-neutral-400 mt-0.5">Informasi akun anggota PMVMJ kamu.</p>
      </div>

      <div className="bg-gradient-to-br from-amber-500/10 to-yellow-400/5 border border-amber-500/20 rounded-2xl p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-yellow-400 flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/20">
          <span className="text-neutral-900 font-black text-2xl">
            {String(member?.name || 'A').charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-white truncate">{member?.name}</h3>
          <p className="text-xs text-neutral-400 truncate">{member?.email}</p>
          <div className="mt-2 inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 text-xs font-medium px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            <span className="capitalize">{member?.role?.replace('_', ' ') ?? 'Anggota PMV'}</span>
          </div>
        </div>
      </div>

      <div className="bg-neutral-800 border border-neutral-700 rounded-2xl overflow-hidden divide-y divide-neutral-700/50">
        {infoRows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between px-5 py-3.5 text-sm">
            <span className="text-neutral-400 text-xs">{label}</span>
            <span className="text-neutral-100 font-medium text-xs text-right">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AktivitasPanel({ member }) {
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
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Aktivitas Internal</h2>
        <p className="text-xs text-neutral-400 mt-0.5">Konfirmasi kehadiran kegiatan internal PMVMJ.</p>
      </div>

      {successId && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-400 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> Kehadiran berhasil dicatat!
        </div>
      )}

      {openActivities.length === 0 ? (
        <div className="bg-neutral-800 border border-neutral-700 rounded-2xl p-8 text-center">
          <Calendar className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
          <p className="text-xs text-neutral-400">Tidak ada aktivitas yang sedang terbuka.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {openActivities.map((act) => {
            const attended = hasAttended(act.id, member.id);
            const attendeeCount = getAttendanceForActivity(act.id).length;
            const isFull = act.maxAttendees && attendeeCount >= act.maxAttendees;

            return (
              <div key={act.id}
                className={`bg-neutral-800 border rounded-2xl p-5 ${attended ? 'border-emerald-500/25' : 'border-neutral-700'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{act.title}</p>
                    <p className="text-xs text-neutral-400 mt-1">{act.description}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-neutral-500">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-amber-400" /> {act.date}</span>
                      {act.location && (
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-amber-400" /> {act.location}</span>
                      )}
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-amber-400" /> {attendeeCount}/{act.maxAttendees}</span>
                    </div>
                  </div>
                  {attended ? (
                    <span className="flex items-center gap-1 bg-emerald-500/15 text-emerald-400 text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Hadir
                    </span>
                  ) : isFull ? (
                    <span className="flex-shrink-0 px-2.5 py-1 rounded-full bg-neutral-700 text-neutral-300 text-xs font-medium">
                      Penuh
                    </span>
                  ) : (
                    <button
                      onClick={() => { setSelected(act); setKeterangan(''); setErrorMsg(''); }}
                      className="flex-shrink-0 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 text-xs font-bold transition"
                    >
                      Isi Kehadiran
                    </button>
                  )}
                </div>

                {selected?.id === act.id && (
                  <form onSubmit={handleSubmit} className="mt-4 pt-4 border-t border-neutral-700 space-y-3">
                    {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
                    <input
                      value={keterangan}
                      onChange={(e) => setKeterangan(e.target.value)}
                      placeholder="Keterangan kehadiran (opsional)..."
                      className="w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 transition"
                    />
                    <div className="flex gap-2 justify-end">
                      <button type="button" onClick={() => setSelected(null)}
                        className="px-3 py-1.5 rounded-lg text-xs text-neutral-400 hover:text-white transition">
                        Batal
                      </button>
                      <button type="submit" disabled={submitting}
                        className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 text-xs font-bold transition flex items-center gap-1 disabled:opacity-60">
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        {submitting ? 'Menyimpan...' : 'Konfirmasi Hadir'}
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
        <div className="bg-neutral-800 border border-neutral-700 rounded-2xl overflow-hidden">
          <p className="text-xs font-semibold text-neutral-400 px-5 py-3 border-b border-neutral-700 uppercase tracking-wider">
            Riwayat Kehadiran
          </p>
          <div className="divide-y divide-neutral-700/50">
            {myHistory.map((r) => {
              const act = activities.find((a) => a.id === r.activityId);
              return (
                <div key={r.id} className="flex items-center justify-between px-5 py-3 text-xs">
                  <div>
                    <p className="text-neutral-200 font-medium">{act?.title ?? '—'}</p>
                    {r.keterangan && <p className="text-neutral-500 mt-0.5">{r.keterangan}</p>}
                  </div>
                  <span className="text-neutral-500 flex items-center gap-1 flex-shrink-0">
                    <Clock className="w-3 h-3" />
                    {r.submittedAt ? new Date(r.submittedAt).toLocaleDateString('id-ID') : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarContent({ activePanel, member, onNav, onLogout }) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-neutral-700/60">
        <div className="flex items-center gap-3">
          <img src={pmvmjGif} alt="PMVMJ" className="w-8 h-8 rounded-lg object-contain bg-neutral-900" />
          <div>
            <p className="text-sm font-bold text-white leading-none">Portal Anggota</p>
            <p className="text-xs text-neutral-500 mt-0.5">PMVMJ</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNav(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              activePanel === id
                ? 'bg-amber-500/15 text-amber-400'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-700/50'
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-neutral-700/60 space-y-1">
        <Link
          to="/"
          target="_blank"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-neutral-700/50 transition"
        >
          <ExternalLink className="w-4 h-4 flex-shrink-0" /> Lihat Website
        </Link>
        <div className="flex items-center gap-3 px-3 py-2.5">
          <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
            <span className="text-amber-400 font-bold text-xs">
              {String(member?.name || 'A').charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-neutral-200 truncate">{member?.name}</p>
            <p className="text-xs text-neutral-500 capitalize">{member?.role?.replace('_', ' ') ?? 'anggota'}</p>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition"
            aria-label="Logout"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MemberDashboardPage() {
  const { member, logout } = useMemberAuth();
  const { schedules, duties, loading: kebaktianLoading } = useKebaktianStore();
  const navigate = useNavigate();

  const [activePanel, setActivePanel] = useState('profil');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleNav = (id) => {
    setActivePanel(id);
    setSidebarOpen(false);
  };

  const renderPanel = () => {
    switch (activePanel) {
      case 'jadwal':    return <KebaktianScheduleView schedules={schedules} loading={kebaktianLoading} />;
      case 'petugas':   return <KebaktianDutyView duties={duties} loading={kebaktianLoading} />;
      case 'aktivitas': return <AktivitasPanel member={member} />;
      case 'password':  return (
        <div className="max-w-md space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">Ganti Password</h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Perbarui password akun ({member?.email}).
            </p>
          </div>
          <div className="bg-neutral-800 border border-neutral-700 rounded-2xl p-6">
            <ChangePasswordForm variant="dashboard" />
          </div>
        </div>
      );
      default:          return <ProfilPanel member={member} />;
    }
  };

  const currentNav = NAV.find((n) => n.id === activePanel);

  return (
    <div className="min-h-screen bg-neutral-900 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 flex-shrink-0 bg-neutral-800/80 border-r border-neutral-700/60 fixed inset-y-0 left-0 z-30">
        <SidebarContent activePanel={activePanel} member={member} onNav={handleNav} onLogout={handleLogout} />
      </aside>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Mobile drawer */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-neutral-800 border-r border-neutral-700/60 flex flex-col lg:hidden transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-700/60">
          <p className="text-sm font-bold text-white">Portal Anggota</p>
          <button onClick={() => setSidebarOpen(false)} className="text-neutral-400 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <SidebarContent activePanel={activePanel} member={member} onNav={handleNav} onLogout={handleLogout} />
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-neutral-900/95 border-b border-neutral-700/60 backdrop-blur-sm">
          <div className="flex items-center gap-4 px-6 py-3.5">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-neutral-400 hover:text-white transition p-1">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-neutral-500">Anggota</span>
              <span className="text-neutral-600">/</span>
              <span className="text-white font-medium">{currentNav?.label ?? 'Profil'}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-6 py-8 max-w-6xl w-full mx-auto">
          {renderPanel()}
        </main>
      </div>
    </div>
  );
}
