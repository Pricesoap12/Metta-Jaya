import { useState } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';
import { AdminTable } from '../components/AdminTable';
import { FormField, inputCls, selectCls } from '../components/FormField';
import { ImageUploadField } from '../components/ImageUploadField';

const EMPTY = {
  category: 'waisak', aspect: 'square',
  image: null, captionId: '', captionEn: '',
  altId: '', altEn: '',
};

const ASPECTS = ['square', 'portrait', 'landscape'];

export function GalleryPanel({ gallery }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [catModal, setCatModal] = useState(false);
  const [newCat, setNewCat] = useState({ id: '', labelId: '', labelEn: '' });
  const [formError, setFormError] = useState('');
  const [catError, setCatError] = useState('');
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
    if (!form.captionId.trim()) {
      setFormError('Caption (ID) wajib diisi.');
      return;
    }
    setSaving(true);
    const res = modal === 'add'
      ? await gallery.add(form)
      : await gallery.update(editId, form);
    setSaving(false);

    if (res && !res.success) {
      setFormError(res.message || 'Gagal menyimpan foto.');
      return;
    }
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await gallery.remove(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const addCat = async () => {
    if (!newCat.id.trim() || !newCat.labelId.trim()) {
      setCatError('ID Kategori dan Label (ID) wajib diisi.');
      return;
    }
    const res = await gallery.addCategory(newCat);
    if (res && !res.success) {
      setCatError(res.message || 'Gagal menambahkan kategori.');
      return;
    }
    setNewCat({ id: '', labelId: '', labelEn: '' });
    setCatError('');
    setCatModal(false);
  };

  const columns = [
    { key: 'id', label: '#' },
    { key: 'category', label: 'Kategori' },
    { key: 'aspect',   label: 'Aspect'   },
    { key: 'captionId', label: 'Caption (ID)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Galeri</h2>
          <p className="text-xs text-neutral-400 mt-0.5">{gallery.items.length} foto</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setCatError(''); setCatModal(true); }} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-300 text-sm transition">
            <Plus className="w-3.5 h-3.5" /> Kategori
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition">
            <Plus className="w-4 h-4" /> Tambah Foto
          </button>
        </div>
      </div>

      {/* Categories list */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-4">
        <p className="text-xs font-medium text-neutral-400 mb-2">Kategori aktif:</p>
        <div className="flex flex-wrap gap-2">
          {gallery.categories.map((c) => (
            <div key={c.id} className="flex items-center gap-1.5 bg-neutral-700 rounded-full px-3 py-1 text-xs text-neutral-300">
              {c.labelId}
              {c.id !== 'all' && (
                <button onClick={() => gallery.removeCategory(c.id)} className="text-red-400 hover:text-red-300 ml-1">
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <AdminTable columns={columns} rows={gallery.items} onEdit={openEdit} onDelete={setDeleteTarget} emptyMessage="Belum ada foto." />

      {/* Add/Edit modal */}
      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal} title={modal === 'add' ? 'Tambah Foto' : 'Edit Foto'} size="lg">
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="space-y-4">
          <ImageUploadField
            label="Foto Galeri"
            folder="gallery"
            value={form.image}
            onChange={(url) => setForm((p) => ({ ...p, image: url }))}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Kategori" required>
              <select className={selectCls} value={form.category} onChange={set('category')}>
                {gallery.categories.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>{c.labelId}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Aspect">
              <select className={selectCls} value={form.aspect} onChange={set('aspect')}>
                {ASPECTS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </FormField>
            <FormField label="Caption (ID)" required>
              <input className={inputCls} value={form.captionId} onChange={set('captionId')} />
            </FormField>
            <FormField label="Caption (EN)">
              <input className={inputCls} value={form.captionEn} onChange={set('captionEn')} />
            </FormField>
            <FormField label="Alt Text (ID)">
              <input className={inputCls} value={form.altId} onChange={set('altId')} />
            </FormField>
            <FormField label="Alt Text (EN)">
              <input className={inputCls} value={form.altEn} onChange={set('altEn')} />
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

      {/* New category modal */}
      <AdminModal open={catModal} onClose={() => setCatModal(false)} title="Tambah Kategori" size="sm">
        {catError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {catError}
          </div>
        )}
        <div className="space-y-4">
          <FormField label="ID Kategori" required hint="lowercase, no spaces (e.g. dharma)">
            <input className={inputCls} value={newCat.id} onChange={(e) => { setCatError(''); setNewCat((p) => ({ ...p, id: e.target.value })); }} />
          </FormField>
          <FormField label="Label (ID)" required>
            <input className={inputCls} value={newCat.labelId} onChange={(e) => { setCatError(''); setNewCat((p) => ({ ...p, labelId: e.target.value })); }} />
          </FormField>
          <FormField label="Label (EN)">
            <input className={inputCls} value={newCat.labelEn} onChange={(e) => setNewCat((p) => ({ ...p, labelEn: e.target.value }))} />
          </FormField>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={() => setCatModal(false)} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button onClick={addCat} className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition">Tambah</button>
        </div>
      </AdminModal>

      {/* Delete confirm */}
      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Foto?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Foto <strong className="text-white">{deleteTarget?.captionId}</strong> akan dihapus.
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
