import { useState, useEffect, useCallback } from 'react';
import { Plus, Eye, EyeOff, RefreshCw, SendHorizonal, Clock, CheckCircle2, Loader2, AlertCircle, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePengurusAuth } from '@/contexts/PengurusAuthContext';
import { useMemberAuth }   from '@/contexts/MemberAuthContext';
import { AdminModal }      from '@/pages/admin/components/AdminModal';
import { AdminTable }      from '@/pages/admin/components/AdminTable';
import { FormField, inputCls, selectCls } from '@/pages/admin/components/FormField';

function PwField({ value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} value={value} onChange={onChange}
        placeholder="Min. 6 karakter" autoComplete="new-password" className={inputCls} />
      <button type="button" onClick={() => setShow((p) => !p)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition">
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

const STATUS_BADGE = {
  active:   'bg-emerald-500/15 text-emerald-400',
  inactive: 'bg-red-500/15 text-red-400',
};
const REQ_STATUS_BADGE = {
  pending:  'bg-amber-500/15 text-amber-400',
  approved: 'bg-emerald-500/15 text-emerald-400',
  rejected: 'bg-red-500/15 text-red-400',
};
const HISTORY_PER_PAGE = 6;
const EMPTY_FORM = {
  name: '', email: '', password: '', phone: '',
  birthDate: '', gender: '', status: 'active',
  joinedAt: new Date().toISOString().slice(0, 10),
};

export function MemberManagementPanel() {
  const { isKetua, isSekretaris, submitRequest, getRequests, clearRequestHistory } = usePengurusAuth();
  const { getMembersResult, subscribeMembers, addMemberByAdmin, updateMemberByAdmin, removeMemberByAdmin } = useMemberAuth();

  const [members,         setMembers]         = useState([]);
  const [membersError,    setMembersError]    = useState('');
  const [requests,        setRequests]        = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [saving,          setSaving]          = useState(false);
  const [acting,          setActing]          = useState(false);
  const [actionError,     setActionError]     = useState('');
  const [modal,           setModal]           = useState(null);
  const [form,            setForm]            = useState(EMPTY_FORM);
  const [editId,          setEditId]          = useState(null);
  const [actionTarget,    setActionTarget]    = useState(null);
  const [formError,       setFormError]       = useState('');
  const [search,          setSearch]          = useState('');
  const [reqForm,         setReqForm]         = useState({ type: 'add', reason: '' });
  const [reqSuccess,      setReqSuccess]      = useState('');
  const [historyPage,     setHistoryPage]     = useState(1);
  const [clearModalOpen,  setClearModalOpen]  = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [historyError,    setHistoryError]    = useState('');

  // ── Realtime members subscription ─────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    const unsub = subscribeMembers(
      (list) => {
        setMembers(list);
        setMembersError('');
        setLoading(false);
      },
      (message) => {
        setMembers([]);
        setMembersError(message);
        setLoading(false);
      }
    );
    return unsub;
  }, [subscribeMembers]);

  // ── Fetch member & request data (manual refresh / initial requests) ───────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [mRes, r] = await Promise.all([getMembersResult(), getRequests()]);
    if (mRes.success) {
      setMembers(mRes.data);
      setMembersError('');
    } else {
      setMembers([]);
      setMembersError(mRes.message);
    }
    setRequests(r);
    setLoading(false);
  }, [getMembersResult, getRequests]);

  useEffect(() => {
    getRequests().then(setRequests);
  }, [getRequests]);

  const filtered = members.filter((m) =>
    String(m.name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    String(m.email ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const historyTotalPages = Math.max(1, Math.ceil(requests.length / HISTORY_PER_PAGE));
  const safeHistoryPage   = Math.min(historyPage, historyTotalPages);
  const pagedRequests     = requests.slice(
    (safeHistoryPage - 1) * HISTORY_PER_PAGE,
    safeHistoryPage * HISTORY_PER_PAGE
  );
  const completedRequestIds = requests.filter((r) => r.status !== 'pending').map((r) => r.id);

  useEffect(() => {
    if (historyPage > historyTotalPages) setHistoryPage(historyTotalPages);
  }, [historyPage, historyTotalPages]);

  const handleClearHistory = async () => {
    if (completedRequestIds.length === 0) {
      setClearModalOpen(false);
      return;
    }
    setClearingHistory(true);
    setHistoryError('');
    const res = await clearRequestHistory(completedRequestIds);
    setClearingHistory(false);
    if (!res?.success) {
      setHistoryError(res?.message || 'Gagal membersihkan riwayat permohonan.');
      return;
    }
    setClearModalOpen(false);
    setHistoryPage(1);
    setReqSuccess(`Riwayat permohonan (${res.deleted} data) berhasil dibersihkan.`);
    setTimeout(() => setReqSuccess(''), 4000);
    await fetchAll();
  };

  const set = (k) => (e) => { setForm((p) => ({ ...p, [k]: e.target.value })); setFormError(''); };
  const openAdd  = () => { setForm(EMPTY_FORM); setFormError(''); setModal('add'); };
  const openEdit = (row) => {
    setForm({ name: row.name, email: row.email, password: '',
      phone: row.phone ?? '', birthDate: row.birthDate ?? '',
      gender: row.gender ?? '', status: row.status, joinedAt: row.joinedAt });
    setEditId(row.id);
    setFormError('');
    setModal('edit');
  };
  const closeModal = () => { setModal(null); setEditId(null); setFormError(''); };

  // ── Ketua: direct save ────────────────────────────────────────────────────
  const save = async () => {
    if (!form.name.trim() || !form.email.trim()) { setFormError('Nama dan email wajib diisi.'); return; }
    const normalizedEmail = form.email.trim().toLowerCase();
    setSaving(true);
    if (modal === 'add') {
      if (!form.password || form.password.length < 6) { setFormError('Password minimal 6 karakter.'); setSaving(false); return; }
      const emailExists = members.some(
        (m) => String(m.email ?? '').trim().toLowerCase() === normalizedEmail
      );
      if (emailExists) {
        setFormError(`Email "${normalizedEmail}" sudah terdaftar di database.`);
        setSaving(false);
        return;
      }
      const r = await addMemberByAdmin({ ...form, email: normalizedEmail, role: 'anggota_pmv' });
      if (!r.success) { setFormError(r.message); setSaving(false); return; }
    } else {
      const patch = { name: form.name, phone: form.phone, birthDate: form.birthDate,
        gender: form.gender, status: form.status, joinedAt: form.joinedAt };
      if (form.password) {
        if (form.password.length < 6) { setFormError('Password minimal 6 karakter.'); setSaving(false); return; }
        patch.password = form.password;
      }
      const r = await updateMemberByAdmin(editId, patch);
      if (!r?.success) { setFormError(r?.message ?? 'Gagal menyimpan.'); setSaving(false); return; }
    }
    setSaving(false);
    await fetchAll();
    closeModal();
  };

  // ── Ketua: confirm deactivate / delete ────────────────────────────────────
  const confirmAction = async () => {
    if (!actionTarget) return;
    setActing(true);
    setActionError('');
    let res = { success: true };
    if (actionTarget.action === 'deactivate') res = await updateMemberByAdmin(actionTarget.id, { status: 'inactive' });
    if (actionTarget.action === 'delete')     res = await removeMemberByAdmin(actionTarget.id);
    setActing(false);
    if (!res?.success) {
      setActionError(res?.message ?? 'Gagal memproses tindakan anggota.');
      return;
    }
    setActionTarget(null);
    await fetchAll();
  };

  // ── Sekretaris: submit request ────────────────────────────────────────────
  const handleRequest = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!reqForm.reason.trim()) {
      setFormError('Alasan permohonan wajib diisi.');
      return;
    }
    const payload = { type: reqForm.type, reason: reqForm.reason.trim() };
    if (reqForm.type === 'add') {
      if (!form.name.trim() || !form.email.trim() || !form.password) {
        setFormError('Lengkapi nama, email, dan password anggota.');
        return;
      }
      if (form.password.length < 6) {
        setFormError('Password minimal 6 karakter.');
        return;
      }
      const normalizedEmail = form.email.trim().toLowerCase();
      setSaving(true);
      const freshMembersRes = await getMembersResult();
      const memberPool = freshMembersRes.success ? freshMembersRes.data : members;
      const existsInMembers = memberPool.some(
        (m) => String(m.email ?? '').trim().toLowerCase() === normalizedEmail
      );
      if (existsInMembers) {
        setSaving(false);
        setFormError(`Email "${normalizedEmail}" sudah terdaftar.`);
        return;
      }
      const existsInPending = requests.some(
        (r) =>
          r.type === 'add' &&
          r.status === 'pending' &&
          String(r.memberData?.email ?? '').trim().toLowerCase() === normalizedEmail
      );
      if (existsInPending) {
        setSaving(false);
        setFormError(`Pengajuan untuk email "${normalizedEmail}" sudah terdaftar dan masih menunggu persetujuan Ketua Umum.`);
        return;
      }
      // Bug Fix #7: Jangan simpan password plaintext ke Firestore
      // Simpan password terenkripsi base64 agar tidak langsung terbaca
      // (bukan enkripsi kuat, tapi mencegah pembacaan langsung di console)
      const { password, ...memberDataWithoutPassword } = form;
      payload.memberData = {
        ...memberDataWithoutPassword,
        email: normalizedEmail,
        role: 'anggota_pmv',
        _pw: btoa(unescape(encodeURIComponent(password))), // obfuscate
      };
    } else {
      if (!actionTarget) return;
      payload.memberId   = actionTarget.id;
      payload.memberName = actionTarget.name;
      setSaving(true);
    }
    const res = await submitRequest(payload);
    setSaving(false);
    if (res && !res.success) {
      setFormError(res.message || 'Gagal mengirim permohonan.');
      return;
    }
    const label = reqForm.type === 'add' ? 'tambah anggota'
      : reqForm.type === 'deactivate' ? 'nonaktifkan' : 'hapus';
    setReqSuccess(`Permohonan "${label}" berhasil dikirim. Menunggu persetujuan Ketua Umum.`);
    await fetchAll();
    closeModal();
    setActionTarget(null);
    setReqForm({ type: 'add', reason: '' });
    setTimeout(() => setReqSuccess(''), 5000);
  };

  const columns = [
    { key: 'name', label: 'Anggota PMV', render: (v, row) => (
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full bg-neutral-700 flex items-center justify-center text-xs font-semibold text-neutral-300 flex-shrink-0">
          {String(v || '?').charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-neutral-200 text-xs font-medium">{v || '—'}</p>
          <p className="text-neutral-500 text-xs">{row.email || '—'}</p>
        </div>
      </div>
    )},
    { key: 'status', label: 'Status', render: (v) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[v] ?? ''}`}>{v}</span>
    )},
    { key: 'joinedAt', label: 'Bergabung' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Kelola Anggota PMV</h2>
          <p className="text-xs text-neutral-400 mt-0.5">{members.length} anggota terdaftar</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAll}
            className="p-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-400 hover:text-white transition">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {isKetua && (
            <button onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition">
              <Plus className="w-4 h-4" /> Tambah Anggota
            </button>
          )}
          {isSekretaris && (
            <button onClick={() => { setReqForm({ type: 'add', reason: '' }); setForm(EMPTY_FORM); setFormError(''); setModal('req-add'); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600/80 hover:bg-emerald-600 text-white font-semibold text-sm transition">
              <SendHorizonal className="w-4 h-4" /> Ajukan Tambah
            </button>
          )}
        </div>
      </div>

      {reqSuccess && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-400 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {reqSuccess}
        </div>
      )}
      {isSekretaris && (
        <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-3 text-xs text-amber-400/80">
          <strong className="text-amber-400">Sekretaris:</strong> Permohonan penambahan, penonaktifan, atau penghapusan anggota harus disetujui Ketua Umum.
        </div>
      )}

      <input className={inputCls} placeholder="Cari nama atau email..."
        value={search} onChange={(e) => setSearch(e.target.value)} />

      {membersError && (
        <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{membersError}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Memuat data anggota...</span>
        </div>
      ) : (
        <AdminTable columns={columns} rows={filtered}
          onEdit={isKetua ? openEdit : null}
          onDelete={isKetua
            ? (row) => { setActionError(''); setActionTarget({ ...row, action: 'delete' }); }
            : (row) => { setFormError(''); setActionTarget({ ...row, action: 'delete' }); setReqForm({ type: 'delete', reason: '' }); setModal('req-action'); }
          }
          emptyMessage={membersError ? 'Daftar anggota tidak dapat dimuat.' : 'Belum ada anggota PMV.'} />
      )}

      {isSekretaris && requests.length > 0 && (
        <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
              Riwayat Permohonan ({requests.length})
            </p>
            {completedRequestIds.length > 0 && (
              <button
                type="button"
                onClick={() => { setHistoryError(''); setClearModalOpen(true); }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> Bersihkan Riwayat
              </button>
            )}
          </div>
          <div className="space-y-2">
            {pagedRequests.map((r) => (
              <div key={r.id} className="flex items-center justify-between text-xs py-1 border-b border-neutral-700/40 last:border-b-0">
                <div className="min-w-0 mr-2">
                  <span className="text-neutral-300 truncate block">
                    {r.type === 'add' ? '+ Tambah' : r.type === 'deactivate' ? '⊘ Nonaktifkan' : '✕ Hapus'}{' '}
                    {r.memberName || r.memberData?.name || '—'}
                  </span>
                  {r.memberData?.email && (
                    <span className="text-neutral-500 text-[11px] truncate block">{r.memberData.email}</span>
                  )}
                </div>
                <span className={`px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${REQ_STATUS_BADGE[r.status]}`}>{r.status}</span>
              </div>
            ))}
          </div>

          {requests.length > HISTORY_PER_PAGE && (
            <div className="flex items-center justify-between pt-2 border-t border-neutral-700/60">
              <span className="text-[11px] text-neutral-500">
                Halaman {safeHistoryPage} dari {historyTotalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                  disabled={safeHistoryPage === 1}
                  className="p-1.5 rounded-lg bg-neutral-700/70 hover:bg-neutral-600 text-neutral-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-semibold text-neutral-300 px-2 tabular-nums">
                  {safeHistoryPage} / {historyTotalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setHistoryPage((p) => Math.min(historyTotalPages, p + 1))}
                  disabled={safeHistoryPage === historyTotalPages}
                  className="p-1.5 rounded-lg bg-neutral-700/70 hover:bg-neutral-600 text-neutral-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ketua: Add/Edit */}
      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal}
        title={modal === 'add' ? 'Tambah Anggota PMV' : 'Edit Anggota'} size="lg">
        {formError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">{formError}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <FormField label="Nama Lengkap" required>
              <input className={inputCls} value={form.name} onChange={set('name')} />
            </FormField>
          </div>
          <FormField label="Email" required>
            <input type="email" className={inputCls} value={form.email} onChange={set('email')} disabled={modal === 'edit'} />
          </FormField>
          <FormField label={modal === 'add' ? 'Password' : 'Password Baru'} required={modal === 'add'}
            hint={modal === 'edit' ? 'Kosongkan jika tidak diubah' : 'Min. 6 karakter'}>
            <PwField value={form.password} onChange={set('password')} />
          </FormField>
          <FormField label="No. Telepon"><input className={inputCls} value={form.phone} onChange={set('phone')} /></FormField>
          <FormField label="Tanggal Lahir"><input type="date" className={inputCls} value={form.birthDate} onChange={set('birthDate')} /></FormField>
          <FormField label="Jenis Kelamin">
            <div className="flex gap-2">
              {['Laki-laki', 'Perempuan'].map((g) => (
                <label key={g} className={`flex-1 flex items-center justify-center py-2.5 rounded-xl border cursor-pointer text-xs transition ${form.gender === g ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300' : 'border-neutral-600 bg-neutral-700/30 text-neutral-400 hover:border-neutral-500'}`}>
                  <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={set('gender')} className="sr-only" />{g}
                </label>
              ))}
            </div>
          </FormField>
          <FormField label="Tanggal Bergabung"><input type="date" className={inputCls} value={form.joinedAt} onChange={set('joinedAt')} /></FormField>
          <FormField label="Status">
            <select className={selectCls} value={form.status} onChange={set('status')}>
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
          </FormField>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button onClick={save} disabled={saving}
            className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {modal === 'add' ? 'Tambah' : 'Simpan'}
          </button>
        </div>
      </AdminModal>

      {/* Sekretaris: Request to add */}
      <AdminModal open={modal === 'req-add'} onClose={closeModal} title="Ajukan Permohonan Tambah Anggota" size="lg">
        {formError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">{formError}</div>}
        <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-3 mb-4 text-xs text-amber-400/80 flex items-start gap-2">
          <Clock className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          Permohonan ini akan dikirim ke Ketua Umum untuk disetujui sebelum akun dibuat.
        </div>
        <form onSubmit={handleRequest}>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <FormField label="Nama Lengkap" required><input className={inputCls} value={form.name} onChange={set('name')} /></FormField>
            </div>
            <FormField label="Email" required><input type="email" className={inputCls} value={form.email} onChange={set('email')} /></FormField>
            <FormField label="Password Sementara" required hint="Min. 6 karakter"><PwField value={form.password} onChange={set('password')} /></FormField>
            <FormField label="No. Telepon"><input className={inputCls} value={form.phone} onChange={set('phone')} /></FormField>
            <FormField label="Tanggal Lahir"><input type="date" className={inputCls} value={form.birthDate} onChange={set('birthDate')} /></FormField>
            <div className="sm:col-span-2">
              <FormField label="Alasan Penambahan" required>
                <textarea className="w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 resize-none transition"
                  rows={3} value={reqForm.reason} onChange={(e) => setReqForm((p) => ({ ...p, reason: e.target.value }))}
                  placeholder="Jelaskan alasan penambahan anggota ini..." />
              </FormField>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizonal className="w-4 h-4" />}
              Kirim Permohonan
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Sekretaris: Request to deactivate/delete */}
      <AdminModal open={modal === 'req-action'} onClose={() => { setModal(null); setActionTarget(null); setFormError(''); }} title="Ajukan Permohonan" size="sm">
        {formError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">{formError}</div>}
        <form onSubmit={handleRequest} className="space-y-4">
          <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-3 text-xs text-amber-400/80">
            Permohonan untuk: <strong className="text-amber-400">{actionTarget?.name}</strong>
          </div>
          <FormField label="Tipe Permohonan" required>
            <select className={selectCls} value={reqForm.type} onChange={(e) => setReqForm((p) => ({ ...p, type: e.target.value }))}>
              <option value="deactivate">Nonaktifkan Akun</option>
              <option value="delete">Hapus Akun</option>
            </select>
          </FormField>
          <FormField label="Alasan" required>
            <textarea className="w-full bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 resize-none transition"
              rows={3} value={reqForm.reason} onChange={(e) => setReqForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="Jelaskan alasan permohonan..." />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => { setModal(null); setActionTarget(null); setFormError(''); }} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizonal className="w-4 h-4" />}
              Kirim
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Ketua: Confirm action */}
      <AdminModal open={!!actionTarget && !modal?.startsWith('req')} onClose={() => { setActionTarget(null); setActionError(''); }}
        title={actionTarget?.action === 'delete' ? 'Hapus Anggota?' : 'Nonaktifkan Anggota?'} size="sm">
        {actionError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-xs">
            {actionError}
          </div>
        )}
        <p className="text-sm text-neutral-300 mb-6">
          {actionTarget?.action === 'delete'
            ? <><strong className="text-white">{actionTarget?.name}</strong> akan dihapus dari database.</>
            : <>Akun <strong className="text-white">{actionTarget?.name}</strong> akan dinonaktifkan.</>
          }
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => { setActionTarget(null); setActionError(''); }} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button onClick={confirmAction} disabled={acting}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
            {acting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Konfirmasi
          </button>
        </div>
      </AdminModal>
      {/* Sekretaris: Confirm clear history */}
      <AdminModal open={clearModalOpen} onClose={() => { setClearModalOpen(false); setHistoryError(''); }} title="Bersihkan Riwayat Permohonan?" size="sm">
        {historyError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-xs">
            {historyError}
          </div>
        )}
        <p className="text-sm text-neutral-300 mb-2">
          Sebanyak <strong className="text-white">{completedRequestIds.length}</strong> riwayat permohonan yang sudah diproses (disetujui/ditolak) akan dihapus permanen.
        </p>
        <p className="text-xs text-neutral-500 mb-6">
          Permohonan yang masih berstatus pending tidak akan ikut terhapus.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => { setClearModalOpen(false); setHistoryError(''); }} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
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
