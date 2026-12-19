import { Newspaper, CalendarDays, Images, Activity, Clock, Users, LayoutTemplate, Database, RefreshCw } from 'lucide-react';

const StatCard = ({ icon: Icon, label, count, color }) => (
  <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-5 flex items-center gap-4">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-white">{count}</p>
      <p className="text-xs text-neutral-400 mt-0.5">{label}</p>
    </div>
  </div>
);

export function OverviewPanel({ store }) {
  const stats = [
    { icon: LayoutTemplate, label: 'Hero Slides',  count: store.hero.slides.length,      color: 'bg-amber-500' },
    { icon: Newspaper,      label: 'Berita',        count: store.news.items.length,        color: 'bg-blue-500' },
    { icon: CalendarDays,   label: 'Events',        count: store.events.items.length,      color: 'bg-emerald-500' },
    { icon: Images,         label: 'Foto Galeri',   count: store.gallery.items.length,     color: 'bg-purple-500' },
    { icon: Activity,       label: 'Aktivitas',     count: store.activities.items.length,  color: 'bg-rose-500' },
    { icon: Clock,          label: 'Timeline',      count: store.timeline.items.length,    color: 'bg-teal-500' },
    { icon: Users,          label: 'Anggota PMV',   count: store.users.items.length,       color: 'bg-indigo-500' },
  ];

  const upcomingEvents = store.events.items.filter((e) =>
    e.status === 'upcoming' || e.status === 'ongoing'
  );

  const featuredNews = store.news.items.find((n) => n.featured);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Selamat Datang, Super Admin</h2>
          <p className="text-sm text-neutral-400">
            Ringkasan seluruh konten website PMVMJ.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-neutral-800 border-neutral-700 text-neutral-300">
            <Database className="w-3.5 h-3.5 text-amber-400" />
            Mode Lokal (Siap Koneksi DB Baru)
          </span>
          <button
            onClick={() => { store.refreshContent?.(); store.users.refresh?.(); }}
            className="p-2 rounded-lg bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 text-neutral-400 hover:text-white transition"
            title="Sinkronkan ulang database"
          >
            <RefreshCw className={`w-4 h-4 ${store.loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Quick info */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Upcoming events */}
        <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-amber-400 mb-3">Event Upcoming</h3>
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-neutral-500">Tidak ada event upcoming.</p>
          ) : (
            <ul className="space-y-2">
              {upcomingEvents.map((e) => (
                <li key={e.id} className="text-xs text-neutral-300 flex justify-between">
                  <span className="truncate mr-2">{e.titleId}</span>
                  <span className="text-neutral-500 flex-shrink-0">{e.date}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Featured news */}
        <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-amber-400 mb-3">Berita Featured</h3>
          {featuredNews ? (
            <div>
              <p className="text-xs text-white font-medium truncate">{featuredNews.titleId}</p>
              <p className="text-xs text-neutral-500 mt-1">{featuredNews.date} · {featuredNews.authorId}</p>
              <p className="text-xs text-neutral-400 mt-2 line-clamp-2">{featuredNews.excerptId}</p>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">Tidak ada artikel featured.</p>
          )}
        </div>
      </div>

      {/* Recent users */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-amber-400 mb-3">Anggota Terbaru</h3>
        {store.users.items.length === 0 ? (
          <p className="text-xs text-neutral-500">Belum ada data anggota di database.</p>
        ) : (
          <div className="space-y-2">
            {store.users.items.slice(0, 5).map((u) => (
              <div key={u.id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-neutral-700 flex items-center justify-center text-neutral-300 font-medium text-xs flex-shrink-0">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-neutral-200">{u.name}</p>
                    <p className="text-neutral-500">{u.email}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  u.status === 'active'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-red-500/15 text-red-400'
                }`}>
                  {u.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
