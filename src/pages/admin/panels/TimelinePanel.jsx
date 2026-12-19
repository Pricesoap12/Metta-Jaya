import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';
import { AdminTable } from '../components/AdminTable';
import { FormField, inputCls, textareaCls } from '../components/FormField';

const EMPTY = {
  yearId: '', yearEn: '',
  titleId: '', titleEn: '',
  descId: '', descEn: '',
};

export function TimelinePanel({ timeline }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const openAdd = () => { setForm(EMPTY); setFormError(''); setModal('add'); };
  const openEdit = (row) => { setForm({ ...EMPTY, ...row }); setFormError(''); setEditId(row.id); setModal('edit'); };
  const closeModal = () => { setModal(null); setEditId(null); setFormError(''); };
  const set = (k) => (e) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    setFormError('');
  };

  const save = async () => {
    if (!form.titleId.trim() || !form.yearId.trim()) {
      setFormError('Era/Tahun (ID) dan Judul (ID) wajib diisi.');
      return;
    }
    setSaving(true);
    const res = modal === 'add'
      ? await timeline.add(form)
      : await timeline.update(editId, form);
    setSaving(false);

    if (res && !res.success) {
      setFormError(res.message || 'Gagal menyimpan milestone.');
      return;
    }
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await timeline.remove(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const columns = [
    { key: 'id',     label: '#'      },
    { key: 'yearId', label: 'Era/Tahun (ID)' },
    { key: 'titleId', label: 'Judul (ID)'    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Timeline Sejarah</h2>
          <p className="text-xs text-neutral-400 mt-0.5">{timeline.items.length} milestone</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition">
          <Plus className="w-4 h-4" /> Tambah Milestone
        </button>
      </div>

      <AdminTable columns={columns} rows={timeline.items} onEdit={openEdit} onDelete={setDeleteTarget} emptyMessage="Belum ada milestone timeline." />

      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal} title={modal === 'add' ? 'Tambah Milestone' : 'Edit Milestone'} size="lg">
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Era/Tahun (ID)" required hint="e.g. Awal 2000-an, Kini">
            <input className={inputCls} value={form.yearId} onChange={set('yearId')} placeholder="Awal 2000-an" />
          </FormField>
          <FormField label="Era/Tahun (EN)">
            <input className={inputCls} value={form.yearEn} onChange={set('yearEn')} placeholder="Early 1998" />
          </FormField>
          <FormField label="Judul (ID)" required>
            <input className={inputCls} value={form.titleId} onChange={set('titleId')} />
          </FormField>
          <FormField label="Judul (EN)">
            <input className={inputCls} value={form.titleEn} onChange={set('titleEn')} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField label="Deskripsi (ID)">
              <textarea className={textareaCls} rows={3} value={form.descId} onChange={set('descId')} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField label="Deskripsi (EN)">
              <textarea className={textareaCls} rows={3} value={form.descEn} onChange={set('descEn')} />
            </FormField>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button
            onClick={save}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Simpan
          </button>
        </div>
      </AdminModal>

      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Milestone?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Milestone <strong className="text-white">{deleteTarget?.titleId}</strong> akan dihapus.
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
