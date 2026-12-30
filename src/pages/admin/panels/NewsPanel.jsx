import { useState } from 'react';
import { Plus, Star, Loader2 } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';
import { AdminTable } from '../components/AdminTable';
import { FormField, inputCls, selectCls, textareaCls } from '../components/FormField';
import { ImageUploadField } from '../components/ImageUploadField';

const EMPTY = {
  slug: '', featured: false, category: 'kegiatan',
  titleId: '', titleEn: '',
  excerptId: '', excerptEn: '',
  contentId: '', contentEn: '',
  date: '', authorId: 'Tim PMVMJ', authorEn: 'PMVMJ Team',
  image: null, imageAltId: '', imageAltEn: '',
};

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

export function NewsPanel({ news }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const openAdd = () => {
    setForm({ ...EMPTY, date: new Date().toISOString().slice(0, 10) });
    setFormError('');
    setModal('add');
  };
  const openEdit = (row) => {
    setForm({ ...EMPTY, ...row });
    setFormError('');
    setEditId(row.id);
    setModal('edit');
  };
  const closeModal = () => { setModal(null); setEditId(null); setFormError(''); };

  const set = (k) => (e) => {
    setForm((p) => ({
      ...p,
      [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }));
    setFormError('');
  };

  const save = async () => {
    const slug = (form.slug || toSlug(form.titleId || '')).trim();
    if (!form.titleId.trim()) {
      setFormError('Judul (Indonesia) wajib diisi.');
      return;
    }
    if (!slug) {
      setFormError('Slug wajib diisi.');
      return;
    }
    if (!form.date) {
      setFormError('Tanggal wajib diisi.');
      return;
    }

    setSaving(true);
    const payload = { ...form, slug };
    const res = modal === 'add'
      ? await news.add(payload)
      : await news.update(editId, payload);
    setSaving(false);

    if (res && !res.success) {
      setFormError(res.message || 'Gagal menyimpan artikel.');
      return;
    }
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await news.remove(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const filtered = news.items.filter(
    (n) => String(n.titleId ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'id', label: '#' },
    { key: 'featured', label: 'Featured', render: (v) => v ? <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> : '—' },
    { key: 'titleId', label: 'Judul (ID)' },
    { key: 'category', label: 'Kategori' },
    { key: 'date', label: 'Tanggal' },
    { key: 'authorId', label: 'Penulis' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Berita</h2>
          <p className="text-xs text-neutral-400 mt-0.5">{news.items.length} artikel</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition">
          <Plus className="w-4 h-4" /> Tambah Artikel
        </button>
      </div>

      <input
        className={inputCls}
        placeholder="Cari judul artikel..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <AdminTable columns={columns} rows={filtered} onEdit={openEdit} onDelete={setDeleteTarget} emptyMessage="Belum ada artikel berita." />

      {/* Add / Edit modal */}
      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal} title={modal === 'add' ? 'Tambah Artikel' : 'Edit Artikel'} size="lg">
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="space-y-4">
          <ImageUploadField
            label="Foto Cover Artikel"
            folder="news"
            value={form.image}
            onChange={(url) => setForm((p) => ({ ...p, image: url }))}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Judul (Indonesia)" required>
              <input className={inputCls} value={form.titleId} onChange={set('titleId')} />
            </FormField>
            <FormField label="Judul (English)">
              <input className={inputCls} value={form.titleEn} onChange={set('titleEn')} />
            </FormField>
            <FormField label="Slug" hint="Otomatis dari judul jika dikosongkan">
              <input className={inputCls} value={form.slug} onChange={set('slug')} placeholder="nama-artikel" />
            </FormField>
            <FormField label="Kategori" required>
              <select className={selectCls} value={form.category} onChange={set('category')}>
                {news.categories.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>{c.labelId}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Tanggal" required>
              <input type="date" className={inputCls} value={form.date} onChange={set('date')} />
            </FormField>
            <FormField label="Penulis (ID)">
              <input className={inputCls} value={form.authorId} onChange={set('authorId')} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Ringkasan (Indonesia)">
                <textarea className={textareaCls} rows={2} value={form.excerptId} onChange={set('excerptId')} />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Ringkasan (English)">
                <textarea className={textareaCls} rows={2} value={form.excerptEn} onChange={set('excerptEn')} />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Isi Artikel Lengkap (Indonesia)">
                <textarea className={textareaCls} rows={5} value={form.contentId} onChange={set('contentId')} placeholder="Tulis paragraf lengkap berita di sini..." />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Isi Artikel Lengkap (English)">
                <textarea className={textareaCls} rows={5} value={form.contentEn} onChange={set('contentEn')} placeholder="Full article content in English..." />
              </FormField>
            </div>
            <div className="sm:col-span-2 flex items-center gap-3">
              <input type="checkbox" id="featured" checked={form.featured} onChange={set('featured')} className="w-4 h-4 accent-amber-500" />
              <label htmlFor="featured" className="text-sm text-neutral-300 cursor-pointer">
                Jadikan artikel featured (hanya satu artikel bisa featured)
              </label>
            </div>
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

      {/* Delete confirm */}
      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Artikel?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Artikel <strong className="text-white">{deleteTarget?.titleId}</strong> akan dihapus.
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
