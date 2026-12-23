import { useState, useEffect, useCallback } from 'react';
import { Mail, MailOpen, Trash2, RefreshCw, Loader2, Inbox } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';

function formatTimestamp(ts) {
  if (!ts) return '—';
  const date = typeof ts?.toDate === 'function'
    ? ts.toDate()
    : typeof ts?.seconds === 'number'
    ? new Date(ts.seconds * 1000)
    : new Date(ts);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('id-ID');
}

export function MessagesPanel({ messages }) {
  // messages.items sudah realtime dari Firestore via SiteContentContext
  const items = messages.items ?? [];
  const [loading,      setLoading]      = useState(false);
  const [filter,       setFilter]       = useState('all');
  const [selected,     setSelected]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId,       setBusyId]       = useState(null);

  // Sinkronkan selected jika items berubah (realtime update)
  useEffect(() => {
    if (selected) {
      const updated = items.find((m) => m.id === selected.id);
      if (updated) setSelected(updated);
    }
  }, [items]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    await messages.getAll();
    setLoading(false);
  }, [messages]);

  const toggleStatus = async (msg) => {
    const nextStatus = msg.status === 'unread' ? 'read' : 'unread';
    setBusyId(msg.id);
    await messages.updateStatus(msg.id, nextStatus);
    setBusyId(null);
  };

  const openDetail = async (msg) => {
    setSelected(msg);
    if (msg.status === 'unread') {
      await messages.updateStatus(msg.id, 'read');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    await messages.remove(deleteTarget.id);
    setBusyId(null);
    if (selected?.id === deleteTarget.id) setSelected(null);
    setDeleteTarget(null);
  };

  const unreadCount = items.filter((m) => m.status === 'unread').length;
  const filtered = filter === 'all' ? items : items.filter((m) => m.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Pesan Masuk</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {unreadCount > 0
              ? <span className="text-amber-400 font-semibold">{unreadCount} belum dibaca</span>
              : 'Semua pesan sudah dibaca'} · {items.length} total
          </p>
        </div>
        <button
          onClick={fetchMessages}
          className="p-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-400 hover:text-white transition"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex bg-neutral-800 border border-neutral-700 rounded-xl p-1 gap-1">
        {[
          { id: 'all',    label: 'Semua',        count: items.length },
          { id: 'unread', label: 'Belum Dibaca', count: unreadCount },
          { id: 'read',   label: 'Sudah Dibaca', count: items.length - unreadCount },
        ].map(({ id, label, count }) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              filter === id ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            {label}
            <span className={`px-1.5 py-0.5 rounded-full text-xs ${
              filter === id ? 'bg-neutral-600 text-neutral-300' : 'bg-neutral-700/50 text-neutral-600'
            }`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Memuat pesan masuk...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-neutral-800 border border-neutral-700 rounded-xl py-12 text-center text-neutral-500">
          <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Belum ada pesan masuk.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              onClick={() => openDetail(msg)}
              className={`bg-neutral-800 border rounded-xl p-4 cursor-pointer hover:bg-neutral-700/40 transition ${
                msg.status === 'unread' ? 'border-amber-500/30' : 'border-neutral-700'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-sm font-semibold ${msg.status === 'unread' ? 'text-white' : 'text-neutral-300'}`}>
                      {msg.subject}
                    </span>
                    {msg.status === 'unread' && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-400">
                        Baru
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">
                    {msg.name} · <span className="text-neutral-500">{msg.email}</span>
                  </p>
                  <p className="text-xs text-neutral-400 mt-2 line-clamp-2">{msg.message}</p>
                  <p className="text-[11px] text-neutral-600 mt-2">
                    {formatTimestamp(msg.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => toggleStatus(msg)}
                    disabled={busyId === msg.id}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-amber-400 hover:bg-amber-500/10 transition"
                    title={msg.status === 'unread' ? 'Tandai sudah dibaca' : 'Tandai belum dibaca'}
                  >
                    {msg.status === 'unread' ? <MailOpen className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(msg)}
                    disabled={busyId === msg.id}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Hapus pesan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail modal */}
      <AdminModal open={!!selected} onClose={() => setSelected(null)} title={selected?.subject || 'Detail Pesan'} size="md">
        {selected && (
          <div className="space-y-4">
            <div className="bg-neutral-900/50 border border-neutral-700/60 rounded-xl p-4 text-xs space-y-1.5">
              <p className="text-neutral-400">Pengirim: <span className="text-white font-medium">{selected.name}</span></p>
              <p className="text-neutral-400">Email: <a href={`mailto:${selected.email}`} className="text-amber-400 hover:underline">{selected.email}</a></p>
              <p className="text-neutral-400">Waktu: <span className="text-neutral-300">{formatTimestamp(selected.createdAt)}</span></p>
            </div>
            <div className="text-sm text-neutral-200 whitespace-pre-line leading-relaxed bg-neutral-900/30 border border-neutral-700/40 rounded-xl p-4">
              {selected.message}
            </div>
            <div className="flex justify-between items-center pt-2">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-xs transition"
              >
                Balas via Email
              </a>
              <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">
                Tutup
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Delete confirm */}
      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Pesan?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Pesan dari <strong className="text-white">{deleteTarget?.name}</strong> akan dihapus permanen.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button
            onClick={confirmDelete}
            disabled={busyId === deleteTarget?.id}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition disabled:opacity-60"
          >
            Hapus
          </button>
        </div>
      </AdminModal>
    </div>
  );
}
