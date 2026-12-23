import { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, XCircle, Clock, RefreshCw, AlertCircle, Loader2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePengurusAuth } from '@/contexts/PengurusAuthContext';
import { useMemberAuth }   from '@/contexts/MemberAuthContext';
import { AdminModal }      from '@/pages/admin/components/AdminModal';

const STATUS_BADGE = {
  pending:  'bg-amber-500/15 text-amber-400 border border-amber-500/20',
  approved: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
  rejected: 'bg-red-500/15 text-red-400 border border-red-500/20',
};
const TYPE_LABEL = {
  add:        { label: 'Tambah Anggota',   color: 'text-emerald-400' },
  deactivate: { label: 'Nonaktifkan Akun', color: 'text-amber-400'   },
  delete:     { label: 'Hapus Akun',       color: 'text-red-400'     },
};

const ITEMS_PER_PAGE = 6;

export function RequestsPanel() {
  const { getRequests, approveRequest, rejectRequest, clearRequestHistory, isKetua } = usePengurusAuth();
  const { addMemberByAdmin, updateMemberByAdmin, removeMemberByAdmin } = useMemberAuth();

  const [requests,        setRequests]        = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [rejectModal,     setRejectModal]     = useState(null);
  const [rejectNote,      setRejectNote]      = useState('');
  const [detailModal,     setDetailModal]     = useState(null);
  const [filter,          setFilter]          = useState('all');
  const [page,            setPage]            = useState(1);
  const [clearModalOpen,  setClearModalOpen]  = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [successMsg,      setSuccessMsg]      = useState('');
  const [errorMsg,        setErrorMsg]        = useState('');
  const [processing,      setProcessing]      = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    const data = await getRequests();
    setRequests(data);
    setLoading(false);
  }, [getRequests]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const filtered = filter === 'all' ? requests : requests.filter((r) => r.status === filter);
  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const completedRequestIds = requests.filter((r) => r.status !== 'pending').map((r) => r.id);
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage   = Math.min(page, totalPages);
  const paginated  = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const handleClearHistory = async () => {
    if (completedRequestIds.length === 0) {
      setClearModalOpen(false);
      return;
    }
    setClearingHistory(true);
    setErrorMsg('');
    const res = await clearRequestHistory(completedRequestIds);
    setClearingHistory(false);
    if (!res?.success) {
      setErrorMsg(res?.message || 'Gagal membersihkan riwayat permohonan.');
      setClearModalOpen(false);
      return;
    }
    setClearModalOpen(false);
    setPage(1);
    await fetchRequests();
    flash(`Riwayat penerimaan/permohonan (${res.deleted} data) berhasil dibersihkan.`);
  };

  const flash = (msg) => { setErrorMsg(''); setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 4000); };

  const handleApprove = async (req) => {
    setProcessing(true);
    setErrorMsg('');

    // Execute the member mutation FIRST so failed actions don't leave a request falsely marked approved
    let actionRes = { success: true };
    if (req.type === 'add' && req.memberData) {
      // Bug Fix #7: Decode password yang di-obfuscate saat disimpan
      let memberData = { ...req.memberData };
      if (memberData._pw) {
        try {
          memberData.password = decodeURIComponent(escape(atob(memberData._pw)));
        } catch {
          setProcessing(false);
          setErrorMsg('Data permohonan rusak. Minta sekretaris mengajukan ulang.');
          return;
        }
        delete memberData._pw;
      }
      actionRes = await addMemberByAdmin({ ...memberData, role: 'anggota_pmv' });
    } else if (req.type === 'deactivate' && req.memberId) {
      actionRes = await updateMemberByAdmin(req.memberId, { status: 'inactive' });
    } else if (req.type === 'delete' && req.memberId) {
      actionRes = await removeMemberByAdmin(req.memberId);
    }

    if (!actionRes?.success) {
      setProcessing(false);
      setErrorMsg(actionRes?.message || 'Gagal mengeksekusi tindakan pada data anggota.');
      return;
    }

    const approveRes = await approveRequest(req.id);
    if (!approveRes?.success) {
      setProcessing(false);
      setErrorMsg(approveRes?.message || 'Tindakan anggota berhasil, tetapi status permohonan gagal diperbarui.');
      return;
    }

    await fetchRequests();
    setProcessing(false);
    flash('Permohonan disetujui dan tindakan telah dieksekusi.');
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setProcessing(true);
    await rejectRequest(rejectModal.id, rejectNote);
    setRejectModal(null);
    setRejectNote('');
    await fetchRequests();
    setProcessing(false);
    flash('Permohonan ditolak.');
  };

  if (!isKetua) {
    return (
      <div className="flex items-center gap-3 bg-amber-500/5 border border-amber-500/15 rounded-xl p-6 text-amber-400/80 text-sm">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        Panel ini hanya dapat diakses oleh Ketua Umum.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Permohonan dari Sekretaris</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {pendingCount > 0
              ? <span className="text-amber-400 font-semibold">{pendingCount} menunggu persetujuan</span>
              : 'Tidak ada permohonan pending'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {completedRequestIds.length > 0 && (
            <button
              onClick={() => setClearModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition"
            >
              <Trash2 className="w-3.5 h-3.5" /> Bersihkan Riwayat
            </button>
          )}
          <button onClick={fetchRequests}
            className="p-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-400 hover:text-white transition" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-400 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex bg-neutral-800 border border-neutral-700 rounded-xl p-1 gap-1">
        {[
          { id: 'all',      label: 'Semua',     count: requests.length },
          { id: 'pending',  label: 'Pending',   count: requests.filter((r) => r.status === 'pending').length  },
          { id: 'approved', label: 'Disetujui', count: requests.filter((r) => r.status === 'approved').length },
          { id: 'rejected', label: 'Ditolak',   count: requests.filter((r) => r.status === 'rejected').length },
        ].map(({ id, label, count }) => (
          <button key={id} onClick={() => { setFilter(id); setPage(1); }}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              filter === id ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'
            }`}>
            {label}
            <span className={`px-1.5 py-0.5 rounded-full text-xs ${filter === id ? 'bg-neutral-600 text-neutral-300' : 'bg-neutral-700/50 text-neutral-600'}`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Memuat permohonan...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-neutral-500 text-sm">Tidak ada permohonan.</div>
      ) : (
        <div className="space-y-3">
          {paginated.map((req) => {
            const typeInfo = TYPE_LABEL[req.type] ?? { label: req.type, color: 'text-neutral-400' };
            return (
              <div key={req.id} className={`bg-neutral-800 border rounded-xl p-4 ${req.status === 'pending' ? 'border-amber-500/20' : 'border-neutral-700'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-semibold ${typeInfo.color}`}>{typeInfo.label}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[req.status]}`}>
                        {req.status === 'pending' ? 'Menunggu' : req.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-200 mt-1 font-medium">{req.memberName || req.memberData?.name || '—'}</p>
                    {req.memberData?.email && <p className="text-xs text-neutral-500">{req.memberData.email}</p>}
                    <p className="text-xs text-neutral-400 mt-1.5 line-clamp-2">{req.reason}</p>
                    {req.reviewNote && <p className="text-xs text-red-400 mt-1">Catatan: {req.reviewNote}</p>}
                    <p className="text-xs text-neutral-600 mt-2">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {req.submittedAt || req.createdAt
                        ? new Date(req.submittedAt || req.createdAt?.seconds * 1000 || req.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                        : '—'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button onClick={() => setDetailModal(req)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-300 text-xs transition">
                      Detail
                    </button>
                    {req.status === 'pending' && (
                      <>
                        <button onClick={() => handleApprove(req)} disabled={processing}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition flex items-center gap-1 disabled:opacity-60">
                          {processing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />} Setujui
                        </button>
                        <button onClick={() => { setRejectModal(req); setRejectNote(''); }}
                          className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Tolak
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length > ITEMS_PER_PAGE && (
            <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
              <span className="text-xs text-neutral-500">
                Halaman {safePage} dari {totalPages} · {filtered.length} data
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="p-2 rounded-lg bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 text-neutral-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-neutral-300 px-2.5 tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="p-2 rounded-lg bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 text-neutral-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detail modal */}
      <AdminModal open={!!detailModal} onClose={() => setDetailModal(null)} title="Detail Permohonan" size="md">
        {detailModal && (
          <div className="space-y-3 text-sm">
            {[
              ['Tipe',          TYPE_LABEL[detailModal.type]?.label ?? detailModal.type],
              ['Status',        detailModal.status],
              ['Nama',          detailModal.memberName || detailModal.memberData?.name || '—'],
              ['Email',         detailModal.memberData?.email || '—'],
              ['Telepon',       detailModal.memberData?.phone || '—'],
              ['Alasan',        detailModal.reason],
              ['Diajukan', detailModal.submittedAt || detailModal.createdAt
                ? new Date(detailModal.submittedAt || detailModal.createdAt?.seconds * 1000 || detailModal.createdAt).toLocaleString('id-ID')
                : '—'],
              ['Direview',      detailModal.reviewedAt ? new Date(detailModal.reviewedAt).toLocaleString('id-ID') : '—'],
              ['Catatan Review',detailModal.reviewNote || '—'],
            ].map(([label, value]) => (
              <div key={label} className="flex gap-3">
                <span className="w-32 text-neutral-500 flex-shrink-0">{label}</span>
                <span className="text-neutral-200">{value}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-end mt-5">
          <button onClick={() => setDetailModal(null)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Tutup</button>
        </div>
      </AdminModal>

      {/* Reject modal */}
      <AdminModal open={!!rejectModal} onClose={() => setRejectModal(null)} title="Tolak Permohonan" size="sm">
        <p className="text-sm text-neutral-300 mb-4">
          Permohonan untuk <strong className="text-white">{rejectModal?.memberName || rejectModal?.memberData?.name}</strong> akan ditolak.
        </p>
        <textarea
          className="w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-red-500 resize-none transition mb-4"
          rows={3} value={rejectNote} onChange={(e) => setRejectNote(e.target.value)}
          placeholder="Tulis alasan penolakan (opsional)..." />
        <div className="flex justify-end gap-3">
          <button onClick={() => setRejectModal(null)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button onClick={handleReject} disabled={processing}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
            {processing && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Tolak Permohonan
          </button>
        </div>
      </AdminModal>
      {/* Clear history modal */}
      <AdminModal open={clearModalOpen} onClose={() => setClearModalOpen(false)} title="Bersihkan Riwayat Permohonan?" size="sm">
        <p className="text-sm text-neutral-300 mb-2">
          Sebanyak <strong className="text-white">{completedRequestIds.length}</strong> riwayat permohonan yang sudah diproses (disetujui/ditolak) akan dihapus permanen.
        </p>
        <p className="text-xs text-neutral-500 mb-6">
          Permohonan yang masih berstatus pending tidak akan ikut terhapus.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setClearModalOpen(false)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button onClick={handleClearHistory} disabled={clearingHistory}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
            {clearingHistory && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Bersihkan
          </button>
        </div>
      </AdminModal>
    </div>
  );
}
