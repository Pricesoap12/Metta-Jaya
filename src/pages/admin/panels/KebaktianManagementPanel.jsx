import { useState } from 'react';
import { Plus, CalendarDays, Users, Loader2, AlertCircle } from 'lucide-react';
import { useKebaktianStore } from '@/hooks/useKebaktianStore';
import { AdminModal }        from '../components/AdminModal';
import { AdminTable }        from '../components/AdminTable';
import { FormField, inputCls, textareaCls } from '../components/FormField';

const EMPTY_SCHEDULE = {
  date: new Date().toISOString().slice(0, 10),
  title: 'Kebaktian Mingguan',
  time: '09:00',
  location: 'Vihara Metta Jaya',
  notes: '',
};

const EMPTY_DUTY = {
  date: new Date().toISOString().slice(0, 10),
  pemimpin: '',
  pemukulGong: '',
  kerapihanSepatu: ['', ''],
  pelayananUmat: ['', '', '', ''],
};

export function KebaktianManagementPanel() {
  const {
    schedules, duties, loading, error,
    addSchedule, updateSchedule, removeSchedule,
    addDuty, updateDuty, removeDuty,
  } = useKebaktianStore();

  const [tab, setTab]               = useState('jadwal');
  const [modal, setModal]           = useState(null); // 'sched-add' | 'sched-edit' | 'duty-add' | 'duty-edit'
  const [editId, setEditId]         = useState(null);
  const [schedForm, setSchedForm]   = useState(EMPTY_SCHEDULE);
  const [dutyForm, setDutyForm]     = useState(EMPTY_DUTY);
  const [formError, setFormError]   = useState('');
  const [saving, setSaving]         = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'sched' | 'duty', item }
  const [deleting, setDeleting]     = useState(false);

  const closeModal = () => {
    setModal(null);
    setEditId(null);
    setFormError('');
  };

  // ── Schedule handlers ─────────────────────────────────────────────────────
  const openAddSchedule = () => {
    setSchedForm(EMPTY_SCHEDULE);
    setFormError('');
    setModal('sched-add');
  };

  const openEditSchedule = (row) => {
    setSchedForm({
      date: row.date ?? '',
      title: row.title ?? '',
      time: row.time ?? '',
      location: row.location ?? '',
      notes: row.notes ?? '',
    });
    setEditId(row.id);
    setFormError('');
    setModal('sched-edit');
  };

  const saveSchedule = async () => {
    if (!schedForm.date || !schedForm.title.trim()) {
      setFormError('Tanggal dan judul jadwal wajib diisi.');
      return;
    }
    setSaving(true);
    const res = modal === 'sched-add'
      ? await addSchedule(schedForm)
      : await updateSchedule(editId, schedForm);
    setSaving(false);
    if (!res?.success) {
      setFormError(res?.message || 'Gagal menyimpan jadwal.');
      return;
    }
    closeModal();
  };

  // ── Duty handlers ─────────────────────────────────────────────────────────
  const openAddDuty = () => {
    setDutyForm({
      ...EMPTY_DUTY,
      kerapihanSepatu: ['', ''],
      pelayananUmat: ['', '', '', ''],
    });
    setFormError('');
    setModal('duty-add');
  };

  const openEditDuty = (row) => {
    const sepatu = Array.isArray(row.kerapihanSepatu) ? [...row.kerapihanSepatu] : [];
    while (sepatu.length < 2) sepatu.push('');
    const pelayanan = Array.isArray(row.pelayananUmat) ? [...row.pelayananUmat] : [];
    while (pelayanan.length < 4) pelayanan.push('');

    setDutyForm({
      date: row.date ?? '',
      pemimpin: row.pemimpin ?? '',
      pemukulGong: row.pemukulGong ?? '',
      kerapihanSepatu: sepatu.slice(0, 2),
      pelayananUmat: pelayanan.slice(0, 4),
    });
    setEditId(row.id);
    setFormError('');
    setModal('duty-edit');
  };

  const setDutyArrayItem = (field, index, value) => {
    setDutyForm((p) => {
      const next = [...p[field]];
      next[index] = value;
      return { ...p, [field]: next };
    });
    setFormError('');
  };

  const saveDuty = async () => {
    if (!dutyForm.date) {
      setFormError('Tanggal wajib diisi.');
      return;
    }
    if (!dutyForm.pemimpin.trim()) {
      setFormError('Nama Pemimpin Kebaktian wajib diisi.');
      return;
    }
    setSaving(true);
    const res = modal === 'duty-add'
      ? await addDuty(dutyForm)
      : await updateDuty(editId, dutyForm);
    setSaving(false);
    if (!res?.success) {
      setFormError(res?.message || 'Gagal menyimpan data petugas.');
      return;
    }
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    if (deleteTarget.type === 'sched') {
      await removeSchedule(deleteTarget.item.id);
    } else {
      await removeDuty(deleteTarget.item.id);
    }
    setDeleting(false);
    setDeleteTarget(null);
  };

  const schedCols = [
    { key: 'date', label: 'Tanggal' },
    { key: 'title', label: 'Judul Kebaktian' },
    { key: 'time', label: 'Waktu' },
    { key: 'location', label: 'Lokasi' },
  ];

  const dutyCols = [
    { key: 'date', label: 'Tanggal' },
    { key: 'pemimpin', label: 'Pemimpin Kebaktian' },
    { key: 'pemukulGong', label: 'Pemukul Gong' },
    {
      key: 'kerapihanSepatu',
      label: 'Kerapihan Sepatu (2)',
      render: (v) => (Array.isArray(v) ? v.filter(Boolean).join(', ') || '—' : '—'),
    },
    {
      key: 'pelayananUmat',
      label: 'Pelayanan Umat (4)',
      render: (v) => (Array.isArray(v) ? v.filter(Boolean).join(', ') || '—' : '—'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Jadwal &amp; Petugas Kebaktian</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Data otomatis tampil di Dashboard Anggota PMV secara realtime.
          </p>
        </div>

        <button
          onClick={tab === 'jadwal' ? openAddSchedule : openAddDuty}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition"
        >
          <Plus className="w-4 h-4" />
          {tab === 'jadwal' ? 'Tambah Jadwal' : 'Tambah Petugas'}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex bg-neutral-800 border border-neutral-700 rounded-xl p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab('jadwal')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === 'jadwal' ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <CalendarDays className="w-3.5 h-3.5" /> Jadwal Kebaktian ({schedules.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('petugas')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === 'petugas' ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Petugas Kebaktian ({duties.length})
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Memuat data kebaktian...</span>
        </div>
      ) : tab === 'jadwal' ? (
        <AdminTable
          columns={schedCols}
          rows={schedules}
          onEdit={openEditSchedule}
          onDelete={(item) => setDeleteTarget({ type: 'sched', item })}
          emptyMessage="Belum ada jadwal kebaktian."
        />
      ) : (
        <AdminTable
          columns={dutyCols}
          rows={duties}
          onEdit={openEditDuty}
          onDelete={(item) => setDeleteTarget({ type: 'duty', item })}
          emptyMessage="Belum ada data petugas kebaktian."
        />
      )}

      {/* Modal Jadwal */}
      <AdminModal
        open={modal === 'sched-add' || modal === 'sched-edit'}
        onClose={closeModal}
        title={modal === 'sched-add' ? 'Tambah Jadwal Kebaktian' : 'Edit Jadwal Kebaktian'}
        size="md"
      >
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Tanggal" required>
            <input
              type="date"
              className={inputCls}
              value={schedForm.date}
              onChange={(e) => { setSchedForm((p) => ({ ...p, date: e.target.value })); setFormError(''); }}
            />
          </FormField>
          <FormField label="Waktu">
            <input
              className={inputCls}
              value={schedForm.time}
              onChange={(e) => setSchedForm((p) => ({ ...p, time: e.target.value }))}
              placeholder="09:00 WIB"
            />
          </FormField>
          <div className="sm:col-span-2">
            <FormField label="Judul Kebaktian" required>
              <input
                className={inputCls}
                value={schedForm.title}
                onChange={(e) => { setSchedForm((p) => ({ ...p, title: e.target.value })); setFormError(''); }}
                placeholder="Kebaktian Mingguan"
              />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField label="Lokasi">
              <input
                className={inputCls}
                value={schedForm.location}
                onChange={(e) => setSchedForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="Vihara Metta Jaya"
              />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField label="Catatan">
              <textarea
                rows={3}
                className={textareaCls}
                value={schedForm.notes}
                onChange={(e) => setSchedForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Catatan tambahan (opsional)..."
              />
            </FormField>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button
            onClick={saveSchedule}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan
          </button>
        </div>
      </AdminModal>

      {/* Modal Petugas */}
      <AdminModal
        open={modal === 'duty-add' || modal === 'duty-edit'}
        onClose={closeModal}
        title={modal === 'duty-add' ? 'Tambah Petugas Kebaktian' : 'Edit Petugas Kebaktian'}
        size="lg"
      >
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Tanggal Kebaktian" required>
            <input
              type="date"
              className={inputCls}
              value={dutyForm.date}
              onChange={(e) => { setDutyForm((p) => ({ ...p, date: e.target.value })); setFormError(''); }}
            />
          </FormField>
          <div />

          <FormField label="Pemimpin Kebaktian (1 nama)" required>
            <input
              className={inputCls}
              value={dutyForm.pemimpin}
              onChange={(e) => { setDutyForm((p) => ({ ...p, pemimpin: e.target.value })); setFormError(''); }}
              placeholder="Nama pemimpin kebaktian"
            />
          </FormField>
          <FormField label="Pemukul Gong (1 nama)">
            <input
              className={inputCls}
              value={dutyForm.pemukulGong}
              onChange={(e) => setDutyForm((p) => ({ ...p, pemukulGong: e.target.value }))}
              placeholder="Nama pemukul gong"
            />
          </FormField>

          <div className="sm:col-span-2 pt-2 border-t border-neutral-700/60">
            <p className="text-xs font-semibold text-neutral-300 mb-3">Kerapihan Sepatu (2 nama)</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[0, 1].map((idx) => (
                <input
                  key={idx}
                  className={inputCls}
                  value={dutyForm.kerapihanSepatu[idx]}
                  onChange={(e) => setDutyArrayItem('kerapihanSepatu', idx, e.target.value)}
                  placeholder={`Petugas Sepatu ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 pt-2 border-t border-neutral-700/60">
            <p className="text-xs font-semibold text-neutral-300 mb-3">Pelayanan Umat (4 nama)</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <input
                  key={idx}
                  className={inputCls}
                  value={dutyForm.pelayananUmat[idx]}
                  onChange={(e) => setDutyArrayItem('pelayananUmat', idx, e.target.value)}
                  placeholder={`Pelayanan Umat ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button
            onClick={saveDuty}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan
          </button>
        </div>
      </AdminModal>

      {/* Delete confirm */}
      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Data?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          {deleteTarget?.type === 'sched'
            ? <>Jadwal <strong className="text-white">{deleteTarget?.item?.title}</strong> ({deleteTarget?.item?.date}) akan dihapus.</>
            : <>Data petugas kebaktian tanggal <strong className="text-white">{deleteTarget?.item?.date}</strong> akan dihapus.</>}
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button
            onClick={confirmDelete}
            disabled={deleting}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Hapus
          </button>
        </div>
      </AdminModal>
    </div>
  );
}
