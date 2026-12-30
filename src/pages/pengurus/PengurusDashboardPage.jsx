import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Newspaper, CalendarDays, Images, Activity,
  Clock, Users, ClipboardList, Mail, Zap, KeyRound, LogOut,
  Menu, X, ExternalLink, Database, CalendarCheck2, Heart,
} from 'lucide-react';
import { usePengurusAuth }    from '@/contexts/PengurusAuthContext';
import { useSiteContent }     from '@/contexts/SiteContentContext';
import { useUserAvatar }      from '@/hooks/useUserAvatar';
import { ChangePasswordForm } from '@/components/ChangePasswordForm';
import { AvatarPhotoModal }   from '@/components/AvatarPhotoModal';

// Panels
import { NewsPanel }                from '@/pages/admin/panels/NewsPanel';
import { EventsPanel }              from '@/pages/admin/panels/EventsPanel';
import { GalleryPanel }             from '@/pages/admin/panels/GalleryPanel';
import { ActivitiesPanel }          from '@/pages/admin/panels/ActivitiesPanel';
import { TimelinePanel }            from '@/pages/admin/panels/TimelinePanel';
import { MessagesPanel }            from '@/pages/admin/panels/MessagesPanel';
import { KebaktianManagementPanel } from '@/pages/admin/panels/KebaktianManagementPanel';
import { MemberManagementPanel }    from './panels/MemberManagementPanel';
import { RequestsPanel }            from './panels/RequestsPanel';
import { InternalActivitiesPanel }  from './panels/InternalActivitiesPanel';
import { KerohanianPanel }          from '@/pages/kerohanian/panels/KerohanianPanel';

// ── Navigation (role-gated) ───────────────────────────────────────────────────
const NAV_ALL = [
  { id: 'overview',            label: 'Overview',           icon: LayoutDashboard, roles: ['ketua_umum', 'sekretaris', 'kerohanian'] },
  { id: 'news',                label: 'Berita',             icon: Newspaper,       roles: ['ketua_umum', 'sekretaris'] },
  { id: 'events',              label: 'Events',             icon: CalendarDays,    roles: ['ketua_umum', 'sekretaris'] },
  { id: 'gallery',             label: 'Galeri',             icon: Images,          roles: ['ketua_umum', 'sekretaris'] },
  { id: 'activities',          label: 'Aktivitas Umum',     icon: Activity,        roles: ['ketua_umum', 'sekretaris'] },
  { id: 'timeline',            label: 'Timeline',           icon: Clock,           roles: ['ketua_umum', 'sekretaris'] },
  { id: 'internal-activities', label: 'Aktivitas Internal', icon: Zap,             roles: ['ketua_umum', 'sekretaris'] },
  { id: 'kebaktian',           label: 'Kebaktian',          icon: CalendarCheck2,  roles: ['ketua_umum', 'sekretaris'] },
  { id: 'kerohanian',          label: 'Kerohanian',         icon: Heart,           roles: ['ketua_umum', 'sekretaris', 'kerohanian'] },
  { id: 'members',             label: 'Kelola Anggota',     icon: Users,           roles: ['ketua_umum', 'sekretaris'] },
  { id: 'messages',            label: 'Pesan Masuk',        icon: Mail,            roles: ['ketua_umum', 'sekretaris'] },
  { id: 'requests',            label: 'Permohonan',         icon: ClipboardList,   roles: ['ketua_umum'] },
  { id: 'password',            label: 'Ganti Password',     icon: KeyRound,        roles: ['ketua_umum', 'sekretaris', 'kerohanian'] },
];

// ── Overview — Pengurus (ketua / sekretaris) ──────────────────────────────────
function OverviewPengurus({ store, isKetua, pendingCount }) {
  const stats = [
    { label: 'Berita',      count: store.news.items.length,     color: 'bg-blue-500'    },
    { label: 'Events',      count: store.events.items.length,   color: 'bg-emerald-500' },
    { label: 'Foto Galeri', count: store.gallery.items.length,  color: 'bg-purple-500'  },
    { label: 'Timeline',    count: store.timeline.items.length, color: 'bg-teal-500'    },
  ];
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Dashboard Pengurus</h2>
          <p className="text-sm text-neutral-400 mt-1">Kelola konten dan anggota PMVMJ.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-neutral-800 border-neutral-700 text-neutral-300">
          <Database className="w-3.5 h-3.5 text-emerald-400" />
          Firebase Connected
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-neutral-800 border border-neutral-700 rounded-xl p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${s.color} flex items-center justify-center flex-shrink-0`}>
              <span className="text-white font-bold text-sm">{s.count}</span>
            </div>
            <p className="text-xs text-neutral-400">{s.label}</p>
          </div>
        ))}
      </div>
      {isKetua && pendingCount > 0 && (
        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
          <ClipboardList className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-400">{pendingCount} Permohonan Menunggu</p>
            <p className="text-xs text-neutral-400 mt-0.5">Ada permohonan dari Sekretaris yang belum ditindaklanjuti.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Overview — Kerohanian ─────────────────────────────────────────────────────
function OverviewKerohanian({ pengurus }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Dashboard Kerohanian</h2>
        <p className="text-sm text-neutral-400 mt-1">
          Selamat datang, <span className="text-violet-400 font-medium">{pengurus?.name}</span>.
          Kelola petugas kebaktian dan catat laporan selesai kebaktian.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-neutral-800 border border-violet-500/20 rounded-xl p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center flex-shrink-0">
            <Heart className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Fitur Kerohanian</p>
            <p className="text-xs text-neutral-400 mt-0.5">Tentukan petugas &amp; catat laporan kebaktian</p>
          </div>
        </div>
        <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-neutral-700 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-5 h-5 text-neutral-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Riwayat Laporan</p>
            <p className="text-xs text-neutral-400 mt-0.5">Lihat semua catatan selesai kebaktian</p>
          </div>
        </div>
      </div>
      <div className="bg-violet-500/5 border border-violet-500/15 rounded-xl p-4">
        <p className="font-semibold text-violet-400 text-sm mb-2">Panduan Singkat</p>
        <ul className="space-y-1 text-xs text-neutral-400 list-disc list-inside">
          <li>Buka menu <strong className="text-neutral-300">Kerohanian</strong> untuk menentukan petugas kebaktian.</li>
          <li>Pilih anggota dari dropdown untuk setiap posisi (Pemimpin, Kerapihan Sepatu, Pelayanan Umat).</li>
          <li>Setelah kebaktian selesai, klik <strong className="text-neutral-300">Selesai Kebaktian</strong> untuk mencatat jumlah umat dan dana.</li>
        </ul>
      </div>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
function SidebarContent({
  nav, activePanel, pendingCount, pengurus, role, photoURL,
  accentCls, activeCls, ringCls, accentTextCls, onNav, onLogout, onOpenAvatar,
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-neutral-700/60">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${accentCls} flex items-center justify-center flex-shrink-0`}>
            <span className="text-white font-black text-xs">{pengurus?.avatar ?? 'P'}</span>
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">Dashboard</p>
            <p className="text-xs text-neutral-500 mt-0.5 capitalize">{role?.replace(/_/g, ' ')}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {nav.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => onNav(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              activePanel === id ? activeCls : 'text-neutral-400 hover:text-white hover:bg-neutral-700/50'
            }`}>
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
            {id === 'requests' && pendingCount > 0 && (
              <span className="ml-auto bg-amber-500 text-neutral-900 text-xs font-bold px-1.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-neutral-700/60 space-y-1">
        <Link to="/" target="_blank"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-neutral-700/50 transition">
          <ExternalLink className="w-4 h-4 flex-shrink-0" /> Lihat Website
        </Link>
        <div className="flex items-center gap-3 px-3 py-2.5">
          <button
            type="button"
            onClick={onOpenAvatar}
            title="Ganti foto profil"
            className={`w-7 h-7 rounded-full overflow-hidden bg-gradient-to-br ${accentCls} flex items-center justify-center flex-shrink-0 hover:ring-2 ${ringCls} transition`}
          >
            {photoURL ? (
              <img src={photoURL} alt={pengurus?.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-bold text-xs">{pengurus?.avatar ?? 'P'}</span>
            )}
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-neutral-200 truncate">{pengurus?.name}</p>
            <p className={`text-xs capitalize ${accentTextCls}`}>{role?.replace(/_/g, ' ')}</p>
          </div>
          <button onClick={onLogout}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition"
            aria-label="Logout" title="Logout">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main dashboard ────────────────────────────────────────────────────────────
export default function PengurusDashboardPage() {
  const { pengurus, isKetua, isKerohanian, logout, getRequests } = usePengurusAuth();
  const navigate = useNavigate();
  const store    = useSiteContent();
  const {
    photoURL, uploading: uploadingPhoto, error: avatarError,
    setError: setAvatarError, uploadAvatar, removeAvatar,
  } = useUserAvatar(pengurus?.uid);

  // Kerohanian mulai di panel kerohanian, pengurus lain mulai di overview
  const [activePanel, setActivePanel]   = useState(isKerohanian ? 'kerohanian' : 'overview');
  const [sidebarOpen, setSidebarOpen]   = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [avatarOpen,  setAvatarOpen]    = useState(false);

  useEffect(() => {
    if (!isKetua) return;
    getRequests().then((reqs) => {
      setPendingCount(reqs.filter((r) => r.status === 'pending').length);
    });
  }, [isKetua, getRequests, activePanel]);

  const role = pengurus?.role;
  const nav  = NAV_ALL.filter((n) => n.roles.includes(role));

  const handleLogout = async () => { await logout(); navigate('/pengurus/login', { replace: true }); };
  const handleNav    = (id) => { setActivePanel(id); setSidebarOpen(false); };

  const renderPanel = () => {
    switch (activePanel) {
      case 'news':                return <NewsPanel news={store.news} />;
      case 'events':              return <EventsPanel events={store.events} />;
      case 'gallery':             return <GalleryPanel gallery={store.gallery} />;
      case 'activities':          return <ActivitiesPanel activities={store.activities} />;
      case 'timeline':            return <TimelinePanel timeline={store.timeline} />;
      case 'internal-activities': return <InternalActivitiesPanel />;
      case 'kebaktian':           return <KebaktianManagementPanel />;
      case 'kerohanian':          return <KerohanianPanel currentUserName={pengurus?.name ?? ''} />;
      case 'members':             return <MemberManagementPanel />;
      case 'messages':            return <MessagesPanel messages={store.messages} />;
      case 'requests':            return isKetua ? <RequestsPanel /> : null;
      case 'password':            return (
        <div className="max-w-md space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">Ganti Password</h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Perbarui password akun {role?.replace(/_/g, ' ')} ({pengurus?.email}).
            </p>
          </div>
          <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-6">
            <ChangePasswordForm variant="dashboard" />
          </div>
        </div>
      );
      default:
        return isKerohanian
          ? <OverviewKerohanian pengurus={pengurus} />
          : <OverviewPengurus store={store} isKetua={isKetua} pendingCount={pendingCount} />;
    }
  };

  const currentNav = nav.find((n) => n.id === activePanel);

  // Warna dinamis per role
  const accentCls    = isKerohanian ? 'from-violet-500 to-purple-400' : 'from-blue-500 to-sky-400';
  const activeCls    = isKerohanian ? 'bg-violet-500/15 text-violet-400' : 'bg-blue-500/15 text-sky-400';
  const ringCls      = isKerohanian ? 'ring-violet-400' : 'ring-blue-400';
  const accentTextCls = isKerohanian ? 'text-violet-400' : 'text-sky-400';
  const avatarAccent = isKerohanian ? 'from-violet-500 to-purple-400 text-white' : 'from-blue-500 to-sky-400 text-white';

  const sidebarProps = {
    nav, activePanel, pendingCount, pengurus, role, photoURL,
    accentCls, activeCls, ringCls, accentTextCls,
    onNav: handleNav, onLogout: handleLogout,
    onOpenAvatar: () => { setAvatarError(''); setAvatarOpen(true); },
  };

  return (
    <div className="min-h-screen bg-neutral-900 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 flex-shrink-0 bg-neutral-800/80 border-r border-neutral-700/60 fixed inset-y-0 left-0 z-30">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Mobile drawer */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-neutral-800 border-r border-neutral-700/60 flex flex-col lg:hidden transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-700/60">
          <p className="text-sm font-bold text-white">Dashboard</p>
          <button onClick={() => setSidebarOpen(false)} className="text-neutral-400 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <SidebarContent {...sidebarProps} />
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
              <span className="text-neutral-500 capitalize">{role?.replace(/_/g, ' ')}</span>
              <span className="text-neutral-600">/</span>
              <span className="text-white font-medium">{currentNav?.label ?? 'Overview'}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 px-6 py-8 max-w-6xl w-full mx-auto">
          {renderPanel()}
        </main>
      </div>

      <AvatarPhotoModal
        open={avatarOpen}
        onClose={() => setAvatarOpen(false)}
        name={pengurus?.name}
        photoURL={photoURL}
        uploading={uploadingPhoto}
        error={avatarError}
        onUpload={uploadAvatar}
        onRemove={removeAvatar}
        accentClass={avatarAccent}
      />
    </div>
  );
}
