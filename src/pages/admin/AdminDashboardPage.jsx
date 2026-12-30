import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, LayoutTemplate, Newspaper, CalendarDays,
  Images, Activity, Clock, Users, Mail, LogOut, Menu, X, ExternalLink, CalendarCheck2,
} from 'lucide-react';

import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useAdminStore } from '@/hooks/useAdminStore';
import { useUserAvatar } from '@/hooks/useUserAvatar';
import { AvatarPhotoModal } from '@/components/AvatarPhotoModal';

import { OverviewPanel }    from './panels/OverviewPanel';
import { HeroPanel }        from './panels/HeroPanel';
import { NewsPanel }        from './panels/NewsPanel';
import { EventsPanel }      from './panels/EventsPanel';
import { GalleryPanel }     from './panels/GalleryPanel';
import { ActivitiesPanel }  from './panels/ActivitiesPanel';
import { TimelinePanel }    from './panels/TimelinePanel';
import { UsersPanel }       from './panels/UsersPanel';
import { MessagesPanel }    from './panels/MessagesPanel';
import { KebaktianManagementPanel } from './panels/KebaktianManagementPanel';

// ── Sidebar navigation items ─────────────────────────────────────────────────
const NAV = [
  { id: 'overview',    label: 'Overview',    icon: LayoutDashboard },
  { id: 'hero',        label: 'Hero Slides', icon: LayoutTemplate  },
  { id: 'news',        label: 'Berita',      icon: Newspaper       },
  { id: 'events',      label: 'Events',      icon: CalendarDays    },
  { id: 'gallery',     label: 'Galeri',      icon: Images          },
  { id: 'activities',  label: 'Aktivitas',   icon: Activity        },
  { id: 'timeline',    label: 'Timeline',    icon: Clock           },
  { id: 'kebaktian',   label: 'Kebaktian',   icon: CalendarCheck2  },
  { id: 'users',       label: 'Pengguna',    icon: Users           },
  { id: 'messages',    label: 'Pesan Masuk', icon: Mail            },
];

function SidebarContent({ activePanel, admin, photoURL, onNav, onLogout, onOpenAvatar }) {
  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-neutral-700/60">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
            <span className="text-neutral-900 font-black text-xs">PA</span>
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">Admin Panel</p>
            <p className="text-xs text-neutral-500 mt-0.5">PMVMJ</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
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

      {/* Footer */}
      <div className="px-3 py-4 border-t border-neutral-700/60 space-y-1">
        {/* View website */}
        <Link
          to="/"
          target="_blank"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-neutral-700/50 transition"
        >
          <ExternalLink className="w-4 h-4 flex-shrink-0" />
          Lihat Website
        </Link>

        {/* Admin info + logout */}
        <div className="flex items-center gap-3 px-3 py-2.5">
          <button
            type="button"
            onClick={onOpenAvatar}
            title="Ganti foto profil"
            className="w-7 h-7 rounded-full overflow-hidden bg-amber-500/20 flex items-center justify-center flex-shrink-0 hover:ring-2 hover:ring-amber-400 transition"
          >
            {photoURL ? (
              <img src={photoURL} alt={admin?.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-amber-400 font-bold text-xs">
                {admin?.name?.charAt(0) ?? 'A'}
              </span>
            )}
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-neutral-200 truncate">{admin?.name}</p>
            <p className="text-xs text-neutral-500 capitalize">{admin?.role}</p>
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

export default function AdminDashboardPage() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const store = useAdminStore();
  const {
    photoURL, uploading: uploadingPhoto, error: avatarError,
    setError: setAvatarError, uploadAvatar, removeAvatar,
  } = useUserAvatar(admin?.uid);

  const [activePanel, setActivePanel] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [avatarOpen, setAvatarOpen]   = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handleNav = (id) => {
    setActivePanel(id);
    setSidebarOpen(false);
  };

  // ── Render active panel ────────────────────────────────────────────────────
  const renderPanel = () => {
    switch (activePanel) {
      case 'overview':   return <OverviewPanel store={store} />;
      case 'hero':       return <HeroPanel hero={store.hero} />;
      case 'news':       return <NewsPanel news={store.news} />;
      case 'events':     return <EventsPanel events={store.events} />;
      case 'gallery':    return <GalleryPanel gallery={store.gallery} />;
      case 'activities': return <ActivitiesPanel activities={store.activities} />;
      case 'timeline':   return <TimelinePanel timeline={store.timeline} />;
      case 'kebaktian':  return <KebaktianManagementPanel />;
      case 'users':      return <UsersPanel users={store.users} />;
      case 'messages':   return <MessagesPanel messages={store.messages} />;
      default:           return <OverviewPanel store={store} />;
    }
  };

  const currentNav = NAV.find((n) => n.id === activePanel);

  return (
    <div className="min-h-screen bg-neutral-900 flex">

      {/* ── Desktop sidebar ── */}
      <aside className="hidden lg:flex lg:flex-col w-60 flex-shrink-0 bg-neutral-800/80 border-r border-neutral-700/60 fixed inset-y-0 left-0 z-30">
        <SidebarContent activePanel={activePanel} admin={admin} photoURL={photoURL} onNav={handleNav} onLogout={handleLogout} onOpenAvatar={() => { setAvatarError(''); setAvatarOpen(true); }} />
      </aside>

      {/* ── Mobile sidebar backdrop ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Mobile drawer ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-neutral-800 border-r border-neutral-700/60 flex flex-col lg:hidden transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-700/60">
          <p className="text-sm font-bold text-white">Admin Panel</p>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-neutral-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <SidebarContent activePanel={activePanel} admin={admin} photoURL={photoURL} onNav={handleNav} onLogout={handleLogout} onOpenAvatar={() => { setAvatarError(''); setAvatarOpen(true); }} />
        </div>
      </aside>

      {/* ── Main content area ── */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">

        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-neutral-900/95 border-b border-neutral-700/60 backdrop-blur-sm">
          <div className="flex items-center gap-4 px-6 py-3.5">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-neutral-400 hover:text-white transition p-1"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-neutral-500">Admin</span>
              <span className="text-neutral-600">/</span>
              <span className="text-white font-medium">
                {currentNav?.label ?? 'Dashboard'}
              </span>
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 px-6 py-8 max-w-6xl w-full mx-auto">
          {renderPanel()}
        </main>
      </div>

      <AvatarPhotoModal
        open={avatarOpen}
        onClose={() => setAvatarOpen(false)}
        name={admin?.name}
        photoURL={photoURL}
        uploading={uploadingPhoto}
        error={avatarError}
        onUpload={uploadAvatar}
        onRemove={removeAvatar}
        accentClass="from-amber-500 to-yellow-400 text-neutral-900"
      />
    </div>
  );
}
