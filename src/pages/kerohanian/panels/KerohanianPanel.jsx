/**
 * KerohanianPanel.jsx
 *
 * Fitur utama role Kerohanian:
 *   1. Tentukan petugas kebaktian (Pemimpin, Kerapihan Sepatu, Pelayanan Umat)
 *      menggunakan dropdown member (semua anggota kecuali superadmin).
 *   2. Tombol "Selesai Kebaktian" → input jumlah umat (cowo/cewe) + dana.
 *   3. Riwayat laporan kebaktian.
 *
 * Dapat diakses oleh: kerohanian, ketua_umum, sekretaris.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Users, CalendarCheck2, Plus, Loader2, AlertCircle,
  CheckCircle2, ChevronDown, ClipboardList, Trash2, Pencil,
  BookOpen,
} from 'lucide-react';
import { useKebaktianStore } from '@/hooks/useKebaktianStore';
import { useMemberAuth }     from '@/contexts/MemberAuthContext';
import { AdminModal }        from '@/pages/admin/components/AdminModal';
import { FormField, inputCls, selectCls, textareaCls } from '@/pages/admin/components/FormField';

// ─── konstanta ────────────────────────────────────────────────────────────────
const EMPTY_DUTY = {
  date:            new Date().toISOString().slice(0, 10),
  pemimpinKebaktian: ['', ''],
  kerapihanSepatu: ['', ''],
  pelayananUmat:   ['', '', '', ''],
};

const EMPTY_REPORT = {
  date:          new Date().toISOString().slice(0, 10),
  umatCowo:      '',
  umatCewe:      '',
  danaTerkumpul: '',
  danaKeluar:    '',
  catatan:       '',
};

// ─── helper ───────────────────────────────────────────────────────────────────
function formatRupiah(val) {
  const n = Number(val);
  if (isNaN(n)) return '—';
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}

function MemberSelect({ value, onChange, members, placeholder, exclude = [] }) {
  const opts = members.filter(
    (m) => m.role !== 'superadmin' && (m.id === value || !exclude.includes(m.id))
  );
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${selectCls} pr-8`}
      >
        <option value="">{placeholder || '— Pilih anggota —'}</option>
        {opts.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}{m.role && m.role !== 'anggota_pmv' ? ` (${m.role.replace('_', ' ')})` : ''}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
    </div>
  );
}

// ─── komponen utama ───────────────────────────────────────────────────────────
export function KerohanianPanel({ currentUserName = '' }) {
  const {
    duties, reports, loading, error,
    addDuty, updateDuty, removeDuty,
    addReport, updateReport, removeReport,
  } = useKebaktianStore();

  const { getMembers } = useMemberAuth();

  const [members,      setMembers]      = useState([]);
  const [membersLoading, setMembersLoading] = useState(true);

  // duty state
  const [dutyModal,    setDutyModal]    = useState(null); // 'add' | 'edit'
  const [dutyEditId,   setDutyEditId]   = useState(null);
  const [dutyForm,     setDutyForm]     = useState(EMPTY_DUTY);
  const [dutyError,    setDutyError]    = useState('');
  const [dutySaving,   setDutySaving]   = useState(false);
  const [dutyDelete,   setDutyDelete]   = useState(null);
  const [dutyDeleting, setDutyDeleting] = useState(false);

  // report state
  const [reportModal,    setReportModal]    = useState(null); // 'add' | 'edit'
  const [reportEditId,   setReportEditId]   = useState(null);
  const [reportForm,     setReportForm]     = useState(EMPTY_REPORT);
  const [reportError,    setReportError]    = useState('');
  const [reportSaving,   setReportSaving]   = useState(false);
  const [reportDelete,   setReportDelete]   = useState(null);
  const [reportDeleting, setReportDeleting] = useState(false);

  const [successMsg, setSuccessMsg] = useState('');
  const [tab, setTab]               = useState('petugas'); // 'petugas' | 'laporan'

  // ── load members ────────────────────────────────────────────────────────────
  useEffect(() => {
    setMembersLoading(true);
    getMembers().then((list) => {
      // Tampilkan semua member kecuali superadmin
      setMembers(list.filter((m) => m.role !== 'superadmin' && m.status !== 'inactive'));
      setMembersLoading(false);
    });
  }, [getMembers]);

  // helper: nama dari member id
  const nameOf = useCallback(
    (id) => members.find((m) => m.id === id)?.name ?? id ?? '—',
    [members]
  );

  const flash = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // ── Duty handlers ─────────────────────────────────────────────────────────
  const setDutyArr = (field, idx, val) => {
    setDutyForm((p) => {
      const next = [...p[field]];
      next[idx] = val;
      return { ...p, [field]: next };
    });
    setDutyError('');
  };

  const openAddDuty = () => {
    setDutyForm({ ...EMPTY_DUTY, date: new Date().toISOString().slice(0, 10) });
    setDutyError('');
    setDutyModal('add');
  };

  const openEditDuty = (row) => {
    const pimpin = Array.isArray(row.pemimpinKebaktian) ? [...row.pemimpinKebaktian] : [];
    while (pimpin.length < 2) pimpin.push('');
    const sepatu = Array.isArray(row.kerapihanSepatu) ? [...row.kerapihanSepatu] : [];
    while (sepatu.length < 2) sepatu.push('');
    const pelayanan = Array.isArray(row.pelayananUmat) ? [...row.pelayananUmat] : [];
    while (pelayanan.length < 4) pelayanan.push('');

    setDutyForm({
      date:              row.date ?? '',
      pemimpinKebaktian: pimpin.slice(0, 2),
      kerapihanSepatu:   sepatu.slice(0, 2),
      pelayananUmat:     pelayanan.slice(0, 4),
    });
    setDutyEditId(row.id);
    setDutyError('');
    setDutyModal('edit');
  };

  const saveDuty = async () => {
    if (!dutyForm.date) { setDutyError('Tanggal wajib diisi.'); return; }
    const hasPemimpin = dutyForm.pemimpinKebaktian.some((v) => v.trim());
    if (!hasPemimpin) { setDutyError('Minimal satu Pemimpin Kebaktian wajib dipilih.'); return; }

    setDutySaving(true);
    // Simpan sebagai teks nama (bukan id) agar mudah ditampilkan di dashboard anggota
    const payload = {
      date:              dutyForm.date,
      pemimpinKebaktian: dutyForm.pemimpinKebaktian.map(nameOf),
      kerapihanSepatu:   dutyForm.kerapihanSepatu.map(nameOf),
      pelayananUmat:     dutyForm.pelayananUmat.map(nameOf),
      // Simpan juga id untuk keperluan editing ulang
      pemimpinIds:       dutyForm.pemimpinKebaktian,
      kerapihanIds:      dutyForm.kerapihanSepatu,
      pelayananIds:      dutyForm.pelayananUmat,
    };

    const res = dutyModal === 'add'
      ? await addDuty(payload)
      : await updateDuty(dutyEditId, payload);

    setDutySaving(false);
    if (!res?.success) { setDutyError(res?.message || 'Gagal menyimpan petugas.'); return; }
    setDutyModal(null);
    setDutyEditId(null);
    flash('Data petugas kebaktian berhasil disimpan.');
  };

  const confirmDeleteDuty = async () => {
    if (!dutyDelete) return;
    setDutyDeleting(true);
    await removeDuty(dutyDelete.id);
    setDutyDeleting(false);
    setDutyDelete(null);
    flash('Data petugas dihapus.');
  };

  // ── Report handlers ───────────────────────────────────────────────────────
  const setRF = (k) => (e) => {
    setReportForm((p) => ({ ...p, [k]: e.target.value }));
    setReportError('');
  };

  const openAddReport = () => {
    setReportForm({ ...EMPTY_REPORT, date: new Date().toISOString().slice(0, 10) });
    setReportError('');
    setReportModal('add');
  };

  const openEditReport = (row) => {
    setReportForm({
      date:          row.date          ?? '',
      umatCowo:      row.umatCowo      ?? '',
      umatCewe:      row.umatCewe      ?? '',
      danaTerkumpul: row.danaTerkumpul ?? '',
      danaKeluar:    row.danaKeluar    ?? '',
      catatan:       row.catatan       ?? '',
    });
    setReportEditId(row.id);
    setReportError('');
    setReportModal('edit');
  };

  const saveReport = async () => {
    if (!reportForm.date) { setReportError('Tanggal wajib diisi.'); return; }
    if (reportForm.umatCowo === '' || reportForm.umatCewe === '') {
      setReportError('Jumlah umat pria dan wanita wajib diisi.'); return;
    }
    if (Number(reportForm.umatCowo) < 0 || Number(reportForm.umatCewe) < 0) {
      setReportError('Jumlah umat tidak boleh negatif.'); return;
    }
    if (reportForm.danaTerkumpul === '') { setReportError('Dana terkumpul wajib diisi.'); return; }
    if (reportForm.danaKeluar === '')    { setReportError('Dana keluar wajib diisi.'); return; }

    setReportSaving(true);
    const payload = {
      ...reportForm,
      recordedBy: currentUserName,
    };
    const res = reportModal === 'add'
      ? await addReport(payload)
      : await updateReport(reportEditId, payload);
    setReportSaving(false);
    if (!res?.success) { setReportError(res?.message || 'Gagal menyimpan laporan.'); return; }
    setReportModal(null);
    setReportEditId(null);
    flash('Laporan kebaktian berhasil disimpan.');
  };

  const confirmDeleteReport = async () => {
    if (!reportDelete) return;
    setReportDeleting(true);
    await removeReport(reportDelete.id);
    setReportDeleting(false);
    setReportDelete(null);
    flash('Laporan dihapus.');
  };

  // ── render helpers ────────────────────────────────────────────────────────
  const renderNames = (arr) => {
    if (!Array.isArray(arr)) return '—';
    const names = arr.filter(Boolean);
    return names.length ? names.join(', ') : '—';
  };

  // Semua id yang sudah dipilih di duty form (untuk exclude dari opsi lain)
  const allSelectedIds = [
    ...dutyForm.pemimpinKebaktian,
    ...dutyForm.kerapihanSepatu,
    ...dutyForm.pelayananUmat,
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Fitur Kerohanian</h2>
          <p className="text-sm text-neutral-400 mt-1">
            Kelola petugas kebaktian dan catat laporan selesai kebaktian.
          </p>
        </div>
        <button
          onClick={tab === 'petugas' ? openAddDuty : openAddReport}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition"
        >
          <Plus className="w-4 h-4" />
          {tab === 'petugas' ? 'Tambah Petugas' : 'Selesai Kebaktian'}
        </button>
      </div>

      {/* Success */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-400 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {successMsg}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-neutral-800 border border-neutral-700 rounded-xl p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab('petugas')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === 'petugas' ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Petugas Kebaktian ({duties.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('laporan')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === 'laporan' ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" /> Laporan Kebaktian ({reports.length})
        </button>
      </div>

      {/* Loading */}
      {loading || membersLoading ? (
        <div className="flex items-center justify-center py-12 text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Memuat data...</span>
        </div>
      ) : tab === 'petugas' ? (
        /* ── Tab Petugas ──────────────────────────────────────────────── */
        duties.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-neutral-600 gap-3">
            <CalendarCheck2 className="w-10 h-10" />
            <p className="text-sm">Belum ada data petugas kebaktian.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {duties.map((d) => (
              <div key={d.id} className="bg-neutral-800 border border-neutral-700 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
                      Kebaktian
                    </span>
                    <p className="text-base font-bold text-white mt-0.5">{d.date}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEditDuty(d)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-violet-400 hover:bg-violet-500/10 transition"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDutyDelete(d)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 font-medium mb-1 uppercase tracking-wide text-[10px]">Pemimpin Kebaktian</p>
                    <p className="text-neutral-200 leading-relaxed">
                      {renderNames(d.pemimpinKebaktian)}
                    </p>
                  </div>
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 font-medium mb-1 uppercase tracking-wide text-[10px]">Kerapihan Sepatu</p>
                    <p className="text-neutral-200 leading-relaxed">
                      {renderNames(d.kerapihanSepatu)}
                    </p>
                  </div>
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 font-medium mb-1 uppercase tracking-wide text-[10px]">Pelayanan Umat</p>
                    <p className="text-neutral-200 leading-relaxed">
                      {renderNames(d.pelayananUmat)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* ── Tab Laporan ──────────────────────────────────────────────── */
        reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-neutral-600 gap-3">
            <BookOpen className="w-10 h-10" />
            <p className="text-sm">Belum ada laporan kebaktian.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="bg-neutral-800 border border-neutral-700 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">Laporan</span>
                    <p className="text-base font-bold text-white mt-0.5">{r.date}</p>
                    {r.recordedBy && (
                      <p className="text-xs text-neutral-500 mt-0.5">Dicatat oleh: {r.recordedBy}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEditReport(r)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-violet-400 hover:bg-violet-500/10 transition"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setReportDelete(r)}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 text-[10px] uppercase tracking-wide mb-1">Umat Pria</p>
                    <p className="text-white font-bold text-base">{r.umatCowo ?? 0}</p>
                  </div>
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 text-[10px] uppercase tracking-wide mb-1">Umat Wanita</p>
                    <p className="text-white font-bold text-base">{r.umatCewe ?? 0}</p>
                  </div>
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 text-[10px] uppercase tracking-wide mb-1">Total Umat</p>
                    <p className="text-violet-400 font-bold text-base">{r.totalUmat ?? 0}</p>
                  </div>
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 text-[10px] uppercase tracking-wide mb-1">Saldo Dana</p>
                    <p className={`font-bold text-sm ${(r.danaSaldo ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatRupiah(r.danaSaldo ?? 0)}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 text-[10px] uppercase tracking-wide mb-1">Dana Terkumpul</p>
                    <p className="text-emerald-400 font-semibold">{formatRupiah(r.danaTerkumpul ?? 0)}</p>
                  </div>
                  <div className="bg-neutral-700/40 rounded-lg p-3">
                    <p className="text-neutral-500 text-[10px] uppercase tracking-wide mb-1">Dana Keluar</p>
                    <p className="text-red-400 font-semibold">{formatRupiah(r.danaKeluar ?? 0)}</p>
                  </div>
                </div>
                {r.catatan && (
                  <p className="text-xs text-neutral-500 mt-3 italic">Catatan: {r.catatan}</p>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* ── Modal Tambah/Edit Petugas ──────────────────────────────────────── */}
      <AdminModal
        open={dutyModal === 'add' || dutyModal === 'edit'}
        onClose={() => { setDutyModal(null); setDutyEditId(null); setDutyError(''); }}
        title={dutyModal === 'add' ? 'Tambah Petugas Kebaktian' : 'Edit Petugas Kebaktian'}
        size="lg"
      >
        {dutyError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {dutyError}
          </div>
        )}

        <div className="space-y-5">
          <FormField label="Tanggal Kebaktian" required>
            <input
              type="date"
              className={inputCls}
              value={dutyForm.date}
              onChange={(e) => { setDutyForm((p) => ({ ...p, date: e.target.value })); setDutyError(''); }}
            />
          </FormField>

          {/* Pemimpin Kebaktian (2 orang) */}
          <div className="border-t border-neutral-700/60 pt-4">
            <p className="text-xs font-semibold text-neutral-300 mb-3">
              Pemimpin Kebaktian <span className="text-neutral-500 font-normal">(2 orang)</span>
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[0, 1].map((idx) => (
                <FormField key={idx} label={`Pemimpin ${idx + 1}`} required={idx === 0}>
                  <MemberSelect
                    value={dutyForm.pemimpinKebaktian[idx]}
                    onChange={(val) => setDutyArr('pemimpinKebaktian', idx, val)}
                    members={members}
                    placeholder={`— Pemimpin ${idx + 1} —`}
                    exclude={allSelectedIds.filter((id) => id !== dutyForm.pemimpinKebaktian[idx])}
                  />
                </FormField>
              ))}
            </div>
          </div>

          {/* Kerapihan Sepatu (2 orang) */}
          <div className="border-t border-neutral-700/60 pt-4">
            <p className="text-xs font-semibold text-neutral-300 mb-3">
              Kerapihan Sepatu <span className="text-neutral-500 font-normal">(2 orang)</span>
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[0, 1].map((idx) => (
                <FormField key={idx} label={`Petugas ${idx + 1}`}>
                  <MemberSelect
                    value={dutyForm.kerapihanSepatu[idx]}
                    onChange={(val) => setDutyArr('kerapihanSepatu', idx, val)}
                    members={members}
                    placeholder={`— Petugas Sepatu ${idx + 1} —`}
                    exclude={allSelectedIds.filter((id) => id !== dutyForm.kerapihanSepatu[idx])}
                  />
                </FormField>
              ))}
            </div>
          </div>

          {/* Pelayanan Umat (4 orang) */}
          <div className="border-t border-neutral-700/60 pt-4">
            <p className="text-xs font-semibold text-neutral-300 mb-3">
              Pelayanan Umat <span className="text-neutral-500 font-normal">(4 orang)</span>
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <FormField key={idx} label={`Pelayan ${idx + 1}`}>
                  <MemberSelect
                    value={dutyForm.pelayananUmat[idx]}
                    onChange={(val) => setDutyArr('pelayananUmat', idx, val)}
                    members={members}
                    placeholder={`— Pelayan Umat ${idx + 1} —`}
                    exclude={allSelectedIds.filter((id) => id !== dutyForm.pelayananUmat[idx])}
                  />
                </FormField>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6 border-t border-neutral-700/60 pt-5">
          <button
            onClick={() => { setDutyModal(null); setDutyEditId(null); setDutyError(''); }}
            className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition"
          >
            Batal
          </button>
          <button
            onClick={saveDuty}
            disabled={dutySaving}
            className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {dutySaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan Petugas
          </button>
        </div>
      </AdminModal>

      {/* ── Modal Selesai Kebaktian (Laporan) ─────────────────────────────── */}
      <AdminModal
        open={reportModal === 'add' || reportModal === 'edit'}
        onClose={() => { setReportModal(null); setReportEditId(null); setReportError(''); }}
        title={reportModal === 'add' ? 'Catat Laporan Selesai Kebaktian' : 'Edit Laporan Kebaktian'}
        size="md"
      >
        {reportError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {reportError}
          </div>
        )}

        <div className="space-y-4">
          <FormField label="Tanggal Kebaktian" required>
            <input
              type="date"
              className={inputCls}
              value={reportForm.date}
              onChange={setRF('date')}
            />
          </FormField>

          <div className="border-t border-neutral-700/60 pt-4">
            <p className="text-xs font-semibold text-neutral-300 mb-3">Jumlah Umat</p>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Jumlah Pria" required>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={reportForm.umatCowo}
                  onChange={setRF('umatCowo')}
                  placeholder="0"
                />
              </FormField>
              <FormField label="Jumlah Wanita" required>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={reportForm.umatCewe}
                  onChange={setRF('umatCewe')}
                  placeholder="0"
                />
              </FormField>
            </div>
            {(reportForm.umatCowo !== '' || reportForm.umatCewe !== '') && (
              <p className="text-xs text-violet-400 mt-2">
                Total umat: {(Number(reportForm.umatCowo) || 0) + (Number(reportForm.umatCewe) || 0)} orang
              </p>
            )}
          </div>

          <div className="border-t border-neutral-700/60 pt-4">
            <p className="text-xs font-semibold text-neutral-300 mb-3">Dana</p>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Dana Terkumpul (Rp)" required>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={reportForm.danaTerkumpul}
                  onChange={setRF('danaTerkumpul')}
                  placeholder="0"
                />
              </FormField>
              <FormField label="Dana Keluar (Rp)" required>
                <input
                  type="number"
                  min="0"
                  className={inputCls}
                  value={reportForm.danaKeluar}
                  onChange={setRF('danaKeluar')}
                  placeholder="0"
                />
              </FormField>
            </div>
            {(reportForm.danaTerkumpul !== '' || reportForm.danaKeluar !== '') && (
              <p className={`text-xs mt-2 font-medium ${
                (Number(reportForm.danaTerkumpul) || 0) - (Number(reportForm.danaKeluar) || 0) >= 0
                  ? 'text-emerald-400'
                  : 'text-red-400'
              }`}>
                Saldo: {formatRupiah((Number(reportForm.danaTerkumpul) || 0) - (Number(reportForm.danaKeluar) || 0))}
              </p>
            )}
          </div>

          <FormField label="Catatan (opsional)">
            <textarea
              rows={3}
              className={textareaCls}
              value={reportForm.catatan}
              onChange={setRF('catatan')}
              placeholder="Catatan tambahan tentang kebaktian ini..."
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-3 mt-6 border-t border-neutral-700/60 pt-5">
          <button
            onClick={() => { setReportModal(null); setReportEditId(null); setReportError(''); }}
            className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition"
          >
            Batal
          </button>
          <button
            onClick={saveReport}
            disabled={reportSaving}
            className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {reportSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan Laporan
          </button>
        </div>
      </AdminModal>

      {/* ── Delete Petugas ─────────────────────────────────────────────────── */}
      <AdminModal
        open={!!dutyDelete}
        onClose={() => setDutyDelete(null)}
        title="Hapus Data Petugas?"
        size="sm"
      >
        <p className="text-sm text-neutral-300 mb-6">
          Data petugas tanggal{' '}
          <strong className="text-white">{dutyDelete?.date}</strong> akan dihapus permanen.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setDutyDelete(null)}
            className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition"
          >
            Batal
          </button>
          <button
            onClick={confirmDeleteDuty}
            disabled={dutyDeleting}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {dutyDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Hapus
          </button>
        </div>
      </AdminModal>

      {/* ── Delete Laporan ─────────────────────────────────────────────────── */}
      <AdminModal
        open={!!reportDelete}
        onClose={() => setReportDelete(null)}
        title="Hapus Laporan Kebaktian?"
        size="sm"
      >
        <p className="text-sm text-neutral-300 mb-6">
          Laporan tanggal{' '}
          <strong className="text-white">{reportDelete?.date}</strong> akan dihapus permanen.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setReportDelete(null)}
            className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition"
          >
            Batal
          </button>
          <button
            onClick={confirmDeleteReport}
            disabled={reportDeleting}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {reportDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Hapus
          </button>
        </div>
      </AdminModal>
    </div>
  );
}
