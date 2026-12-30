import { useState } from 'react';
import { Plus, Users, Calendar, MapPin, Eye, Loader2 } from 'lucide-react';
import { useInternalActivitiesStore } from '@/hooks/useInternalActivitiesStore';
import { usePengurusAuth } from '@/contexts/PengurusAuthContext';
import { AdminModal } from '@/pages/admin/components/AdminModal';
import { FormField, inputCls, selectCls, textareaCls } from '@/pages/admin/components/FormField';

const STATUS_BADGE = {
  open:   'bg-emerald-500/15 text-emerald-400',
  closed: 'bg-neutral-500/15 text-neutral-400',
};

const EMPTY = {
  title: '', description: '', date: '', location: '',
  status: 'open', maxAttendees: 50,
};

export function InternalActivitiesPanel() {
  const { pengurus } = usePengurusAuth();
  const {
    activities, addActivity, updateActivity, removeActivity,
    getAttendanceForActivity,
  } = useInternalActivitiesStore();

  const [modal, setModal]               = useState(null);
  const [form, setForm]                 = useState(EMPTY);
  const [editId, setEditId]             = useState(null);
  const [viewActivity, setViewActivity] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError]       = useState('');
  const [saving, setSaving]             = useState(false);
  const [deleting, setDeleting]         = useState(false);

  const set = (k) => (e) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    setFormError('');
  };

  const openAdd = () => { setForm(EMPTY); setFormError(''); setModal('add'); };
  const openEdit = (row) => {
    setForm({
      title: row.title,
      description: row.description,
      date: row.date,
      location: row.location,
      status: row.status,
      maxAttendees: row.maxAttendees,
    });
    setFormError('');
    setEditId(row.id);
    setModal('edit');
  };
  const closeModal = () => { setModal(null); setEditId(null); setFormError(''); };

  const save = async () => {
    if (!form.title.trim() || !form.date) {
      setFormError('Judul aktivitas dan tanggal wajib diisi.');
      return;
    }
    const maxNum = Number(form.maxAttendees);
    if (!Number.isFinite(maxNum) || maxNum < 1) {
      setFormError('Maksimal peserta minimal 1.');
      return;
    }

    setSaving(true);
    const data = {
      ...form,
      maxAttendees: maxNum,
      createdBy: pengurus?.role ?? 'staff',
    };
    const res = modal === 'add'
      ? await addActivity(data)
      : await updateActivity(editId, data);
    setSaving(false);

    if (res && !res.success) {
      setFormError(res.message || 'Gagal menyimpan aktivitas.');
      return;
    }
    closeModal();
  };

  const attendance = viewActivity ? getAttendanceForActivity(viewActivity.id) : [];

  const columns = [
    { key: 'title', label: 'Aktivitas', render: (v, row) => (
      <div>
        <p className="text-neutral-200 text-xs font-medium">{v}</p>
        <p className="text-neutral-500 text-xs flex items-center gap-1 mt-0.5">
          <Calendar className="w-3 h-3" /> {row.date}
        </p>
      </div>
    )},
    { key: 'status', label: 'Status', render: (v) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[v]}`}>{v === 'open' ? 'Terbuka' : 'Ditutup'}</span>
    )},
    { key: 'id', label: 'Kehadiran', render: (v, row) => {
      const count = getAttendanceForActivity(v).length;
      return (
        <span className="flex items-center gap-1 text-xs text-neutral-400">
          <Users className="w-3 h-3" /> {count}/{row.maxAttendees}
        </span>
      );
    }},
    { key: 'location', label: 'Lokasi', render: (v) => (
      <span className="flex items-center gap-1 text-xs text-neutral-400">
        <MapPin className="w-3 h-3" /> <span className="truncate max-w-[140px]">{v}</span>
      </span>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Aktivitas Internal</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {activities.filter((a) => a.status === 'open').length} aktif · {activities.length} total
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition">
          <Plus className="w-4 h-4" /> Buat Aktivitas
        </button>
      </div>

      {/* Extra action column — view attendance */}
      <div className="overflow-x-auto rounded-xl border border-neutral-700">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-700/50 text-neutral-400 text-xs uppercase tracking-wider">
            <tr>
              {columns.map((c) => <th key={c.key} className="px-4 py-3 font-medium whitespace-nowrap">{c.label}</th>)}
              <th className="px-4 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-700/50">
            {activities.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-neutral-500 text-xs">Belum ada aktivitas internal.</td></tr>
            ) : activities.map((row) => (
              <tr key={row.id} className="bg-neutral-800 hover:bg-neutral-700/40 transition">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-neutral-300 max-w-xs">
                    {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '—')}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => { setViewActivity(row); setModal('attendance'); }}
                      className="p-1.5 rounded-lg text-sky-400 hover:bg-sky-500/10 transition" title="Lihat kehadiran">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => openEdit(row)}
                      className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition" title="Edit">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13l6.293-6.293a1 1 0 011.414 0l1.586 1.586a1 1 0 010 1.414L12 16H9v-3z" /></svg>
                    </button>
                    <button onClick={() => setDeleteTarget(row)}
                      className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition" title="Hapus">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit modal */}
      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal}
        title={modal === 'add' ? 'Buat Aktivitas Internal' : 'Edit Aktivitas'} size="lg">
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <FormField label="Judul Aktivitas" required>
              <input className={inputCls} value={form.title} onChange={set('title')} placeholder="Nama kegiatan internal..." />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField label="Deskripsi">
              <textarea className={textareaCls} rows={3} value={form.description} onChange={set('description')} placeholder="Deskripsi singkat aktivitas..." />
            </FormField>
          </div>
          <FormField label="Tanggal" required>
            <input type="date" className={inputCls} value={form.date} onChange={set('date')} />
          </FormField>
          <FormField label="Lokasi">
            <input className={inputCls} value={form.location} onChange={set('location')} placeholder="Lokasi kegiatan" />
          </FormField>
          <FormField label="Status">
            <select className={selectCls} value={form.status} onChange={set('status')}>
              <option value="open">Terbuka (anggota bisa isi kehadiran)</option>
              <option value="closed">Ditutup</option>
            </select>
          </FormField>
          <FormField label="Maks. Peserta">
            <input type="number" className={inputCls} value={form.maxAttendees} onChange={set('maxAttendees')} min={1} />
          </FormField>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button onClick={save} disabled={saving}
            className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan
          </button>
        </div>
      </AdminModal>

      {/* Attendance viewer */}
      <AdminModal open={modal === 'attendance'} onClose={closeModal}
        title={`Kehadiran — ${viewActivity?.title ?? ''}`} size="lg">
        {attendance.length === 0 ? (
          <p className="text-center text-neutral-500 text-sm py-8">Belum ada anggota yang mengisi kehadiran.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-neutral-700">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-700/50 text-neutral-400 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Keterangan</th>
                  <th className="px-4 py-3">Waktu Submit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-700/50">
                {attendance.map((r, i) => (
                  <tr key={r.id} className="bg-neutral-800">
                    <td className="px-4 py-2.5 text-neutral-500">{i + 1}</td>
                    <td className="px-4 py-2.5 text-neutral-200 font-medium">{r.memberName}</td>
                    <td className="px-4 py-2.5 text-neutral-400">{r.memberEmail}</td>
                    <td className="px-4 py-2.5 text-neutral-300">{r.keterangan || '—'}</td>
                    <td className="px-4 py-2.5 text-neutral-500">
                      {new Date(r.submittedAt).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex justify-end mt-5">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Tutup</button>
        </div>
      </AdminModal>

      {/* Delete confirm */}
      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Aktivitas?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Aktivitas <strong className="text-white">{deleteTarget?.title}</strong> beserta seluruh data kehadiran akan dihapus.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button
            disabled={deleting}
            onClick={async () => {
              setDeleting(true);
              await removeActivity(deleteTarget.id);
              setDeleting(false);
              setDeleteTarget(null);
            }}
            className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
            {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Hapus
          </button>
        </div>
      </AdminModal>
    </div>
  );
}
