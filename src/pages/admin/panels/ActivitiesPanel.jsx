import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';
import { AdminTable } from '../components/AdminTable';
import { FormField, inputCls, selectCls, textareaCls } from '../components/FormField';

const COLORS = ['gold', 'amber', 'rose', 'emerald', 'blue', 'purple', 'teal', 'orange'];

const EMPTY = {
  id: '', icon: 'Heart', color: 'gold',
  labelId: '', labelEn: '',
  descriptionId: '', descriptionEn: '',
};

export function ActivitiesPanel({ activities }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editSlug, setEditSlug] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const openAdd = () => { setForm(EMPTY); setFormError(''); setModal('add'); };
  const openEdit = (row) => { setForm({ ...EMPTY, ...row }); setFormError(''); setEditSlug(row.id); setModal('edit'); };
  const closeModal = () => { setModal(null); setEditSlug(null); setFormError(''); };
  const set = (k) => (e) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    setFormError('');
  };

  const save = async () => {
    if (!form.id.trim() || !form.labelId.trim()) {
      setFormError('ID (slug) dan Nama (ID) wajib diisi.');
      return;
    }
    setSaving(true);
    const res = modal === 'add'
      ? await activities.add(form)
      : await activities.update(editSlug, form);
    setSaving(false);

    if (res && !res.success) {
      setFormError(res.message || 'Gagal menyimpan aktivitas.');
      return;
    }
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await activities.remove(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const columns = [
    { key: 'id',      label: 'ID'    },
    { key: 'icon',    label: 'Icon'  },
    { key: 'color',   label: 'Color', render: (v) => (
      <span className="px-2 py-0.5 rounded-full text-xs bg-neutral-700 text-neutral-300">{v}</span>
    )},
    { key: 'labelId', label: 'Nama (ID)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Aktivitas</h2>
          <p className="text-xs text-neutral-400 mt-0.5">{activities.items.length} aktivitas</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition">
          <Plus className="w-4 h-4" /> Tambah Aktivitas
        </button>
      </div>

      <AdminTable columns={columns} rows={activities.items} onEdit={openEdit} onDelete={setDeleteTarget} emptyMessage="Belum ada aktivitas." />

      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal} title={modal === 'add' ? 'Tambah Aktivitas' : 'Edit Aktivitas'}>
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="ID (slug)" required hint="lowercase, hyphens, unique">
            <input className={inputCls} value={form.id} onChange={set('id')} placeholder="bakti-sosial" disabled={modal === 'edit'} />
          </FormField>
          <FormField label="Icon" hint="Nama ikon dari lucide.dev/icons">
            <input className={inputCls} value={form.icon} onChange={set('icon')} placeholder="Heart" />
          </FormField>
          <FormField label="Warna" required>
            <select className={selectCls} value={form.color} onChange={set('color')}>
              {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>
          <FormField label="Nama (ID)" required>
            <input className={inputCls} value={form.labelId} onChange={set('labelId')} />
          </FormField>
          <FormField label="Nama (EN)">
            <input className={inputCls} value={form.labelEn} onChange={set('labelEn')} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField label="Deskripsi (ID)">
              <textarea className={textareaCls} rows={2} value={form.descriptionId} onChange={set('descriptionId')} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField label="Deskripsi (EN)">
              <textarea className={textareaCls} rows={2} value={form.descriptionEn} onChange={set('descriptionEn')} />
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

      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Aktivitas?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Aktivitas <strong className="text-white">{deleteTarget?.labelId}</strong> akan dihapus.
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
