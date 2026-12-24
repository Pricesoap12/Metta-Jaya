import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Newspaper, CalendarDays, Images, Activity,
  Clock, Users, ClipboardList, Mail, Zap, KeyRound, LogOut, Menu, X, ExternalLink, Database, CalendarCheck2,
} from 'lucide-react';
import { usePengurusAuth }    from '@/contexts/PengurusAuthContext';
import { useSiteContent }     from '@/contexts/SiteContentContext';
import { useUserAvatar }      from '@/hooks/useUserAvatar';
import { ChangePasswordForm } from '@/components/ChangePasswordForm';
import { AvatarPhotoModal }   from '@/components/AvatarPhotoModal';

// Panels
import { NewsPanel }               from '@/pages/admin/panels/NewsPanel';
import { EventsPanel }             from '@/pages/admin/panels/EventsPanel';
import { GalleryPanel }            from '@/pages/admin/panels/GalleryPanel';
import { ActivitiesPanel }         from '@/pages/admin/panels/ActivitiesPanel';
import { TimelinePanel }           from '@/pages/admin/panels/TimelinePanel';
import { MessagesPanel }           from '@/pages/admin/panels/MessagesPanel';
import { KebaktianManagementPanel } from '@/pages/admin/panels/KebaktianManagementPanel';
import { MemberManagementPanel }   from './panels/MemberManagementPanel';
import { RequestsPanel }           from './panels/RequestsPanel';
import { InternalActivitiesPanel } from './panels/InternalActivitiesPanel';

// ── Navigation definition (role-gated) ───────────────────────────────────────
const NAV_ALL = [
  { id: 'overview',            label: 'Overview',           icon: LayoutDashboard, roles: ['ketua_umum', 'sekretaris'] },
  { id: 'news',                label: 'Berita',             icon: Newspaper,       roles: ['ketua_umum', 'sekretaris'] },
  { id: 'events',              label: 'Events',             icon: CalendarDays,    roles: ['ketua_umum', 'sekretaris'] },
  { id: 'gallery',             label: 'Galeri',             icon: Images,          roles: ['ketua_umum', 'sekretaris'] },
  { id: 'activities',          label: 'Aktivitas Umum',     icon: Activity,        roles: ['ketua_umum', 'sekretaris'] },
  { id: 'timeline',            label: 'Timeline',           icon: Clock,           roles: ['ketua_umum', 'sekretaris'] },
  { id: 'internal-activities', label: 'Aktivitas Internal', icon: Zap,             roles: ['ketua_umum', 'sekretaris'] },
  { id: 'kebaktian',           label: 'Kebaktian',          icon: CalendarCheck2,  roles: ['ketua_umum', 'sekretaris'] },
  { id: 'members',             label: 'Kelola Anggota',     icon: Users,           roles: ['ketua_umum', 'sekretaris'] },
  { id: 'messages',            label: 'Pesan Masuk',        icon: Mail,            roles: ['ketua_umum', 'sekretaris'] },
  { id: 'requests',            label: 'Permohonan',         icon: ClipboardList,   roles: ['ketua_umum'] }, // ketua only
  { id: 'password',            label: 'Ganti Password',     icon: KeyRound,        roles: ['ketua_umum', 'sekretaris'] },
];

// ── Overview panel ────────────────────────────────────────────────────────────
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
          Mode Lokal (Siap Koneksi DB Baru)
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

function SidebarContent({
  nav, activePanel, pendingCount, pengurus, role, photoURL,
  accentCls, activeCls, onNav, onLogout, onOpenAvatar,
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
            <p className="text-sm font-bold text-white leading-none">Dashboard Pengurus</p>
            <p className="text-xs text-neutral-500 mt-0.5 capitalize">{role?.replace('_', ' ')}</p>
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
            className={`w-7 h-7 rounded-full overflow-hidden bg-gradient-to-br ${accentCls} flex items-center justify-center flex-shrink-0 hover:ring-2 hover:ring-blue-400 transition`}
          >
            {photoURL ? (
              <img src={photoURL} alt={pengurus?.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-bold text-xs">{pengurus?.avatar ?? 'P'}</span>
            )}
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-neutral-200 truncate">{pengurus?.name}</p>
            <p className="text-xs text-sky-400 capitalize">{role?.replace('_', ' ')}</p>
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
  const { pengurus, isKetua, logout, getRequests } = usePengurusAuth();
  const navigate = useNavigate();
  const store    = useSiteContent();
  const {
    photoURL, uploading: uploadingPhoto, error: avatarError,
    setError: setAvatarError, uploadAvatar, removeAvatar,
  } = useUserAvatar(pengurus?.uid);

  const [activePanel, setActivePanel]   = useState('overview');
  const [sidebarOpen, setSidebarOpen]   = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [avatarOpen, setAvatarOpen]     = useState(false);

  // Fetch pending request count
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
      case 'members':             return <MemberManagementPanel />;
      case 'messages':            return <MessagesPanel messages={store.messages} />;
      case 'requests':            return isKetua ? <RequestsPanel /> : null;
      case 'password':            return (
        <div className="max-w-md space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">Ganti Password</h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Perbarui password akun {role?.replace('_', ' ')} ({pengurus?.email}).
            </p>
          </div>
          <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-6">
            <ChangePasswordForm variant="dashboard" />
          </div>
        </div>
      );
      default:                    return <OverviewPengurus store={store} isKetua={isKetua} pendingCount={pendingCount} />;
    }
  };

  const currentNav = nav.find((n) => n.id === activePanel);

  // Warna biru dinamis untuk role ketua_umum & sekretaris
  const accentCls = 'from-blue-500 to-sky-400';
  const activeCls = 'bg-blue-500/15 text-sky-400';

  const sidebarProps = {
    nav, activePanel, pendingCount, pengurus, role, photoURL,
    accentCls, activeCls, onNav: handleNav, onLogout: handleLogout,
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
          <p className="text-sm font-bold text-white">Dashboard Pengurus</p>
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
              <span className="text-neutral-500">Pengurus</span>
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
        accentClass="from-blue-500 to-sky-400 text-white"
      />
    </div>
  );
}
