import { useState } from 'react';
import { Plus, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';
import { AdminTable } from '../components/AdminTable';
import { FormField, inputCls, textareaCls } from '../components/FormField';
import { ImageUploadField } from '../components/ImageUploadField';

const EMPTY = {
  badgeKey: '', titleKey: '', subtitleKey: '', descriptionKey: '',
  ctaKey: '', ctaSecondaryKey: '',
  badgeId: '', badgeEn: '',
  titleId: '', titleEn: '',
  subtitleId: '', subtitleEn: '',
  descriptionId: '', descriptionEn: '',
  ctaId: '', ctaEn: '',
  ctaSecondaryId: '', ctaSecondaryEn: '',
  ctaTo: '/about', ctaSecondaryTo: '/events',
  bg: null, accentFrom: '#f59e0b', accentTo: '#fbbf24',
};

export function HeroPanel({ hero }) {
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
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
    if (!form.titleId?.trim() && !form.titleKey?.trim()) {
      setFormError('Judul (ID) atau Title Key wajib diisi.');
      return;
    }
    if (!form.ctaTo?.trim()) {
      setFormError('CTA Link wajib diisi.');
      return;
    }
    setSaving(true);
    const res = modal === 'add'
      ? await hero.add(form)
      : await hero.update(editId, form);
    setSaving(false);

    if (res && !res.success) {
      setFormError(res.message || 'Gagal menyimpan slide.');
      return;
    }
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await hero.remove(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const columns = [
    { key: 'id', label: '#' },
    {
      key: 'titleId',
      label: 'Judul Slide',
      render: (v, row) => v || row.titleKey || '—',
    },
    { key: 'ctaTo', label: 'CTA Link' },
    {
      key: 'accentFrom',
      label: 'Accent Color',
      render: (v) => (
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full border border-neutral-600 inline-block" style={{ background: v }} />
          {v}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Hero Slides</h2>
          <p className="text-xs text-neutral-400 mt-0.5">Kelola slide carousel homepage</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition"
        >
          <Plus className="w-4 h-4" /> Tambah Slide
        </button>
      </div>

      {/* Autoplay setting */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-4 flex items-center gap-4 flex-wrap">
        <span className="text-sm text-neutral-300">Autoplay Interval (ms):</span>
        <input
          type="number"
          value={hero.autoplayInterval}
          onChange={(e) => hero.setAutoplayInterval(Number(e.target.value))}
          className="w-28 bg-neutral-700/50 border border-neutral-600 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-amber-500"
          min={2000}
          step={500}
        />
        <span className="text-xs text-neutral-500">(min 2000 ms)</span>
      </div>

      {/* Reorder buttons */}
      {hero.slides.length > 1 && (
        <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-4">
          <p className="text-xs text-neutral-400 mb-3">Urutkan slide (klik panah):</p>
          <div className="space-y-2">
            {hero.slides.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3 text-sm text-neutral-300">
                <span className="w-6 text-neutral-500">{i + 1}.</span>
                <span className="flex-1 truncate">{s.titleId || s.titleKey}</span>
                <button
                  disabled={i === 0}
                  onClick={() => hero.reorder(i, i - 1)}
                  className="p-1 rounded hover:bg-neutral-700 disabled:opacity-30 transition"
                ><ArrowUp className="w-3.5 h-3.5" /></button>
                <button
                  disabled={i === hero.slides.length - 1}
                  onClick={() => hero.reorder(i, i + 1)}
                  className="p-1 rounded hover:bg-neutral-700 disabled:opacity-30 transition"
                ><ArrowDown className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      <AdminTable
        columns={columns}
        rows={hero.slides}
        onEdit={openEdit}
        onDelete={setDeleteTarget}
        emptyMessage="Belum ada slide."
      />

      {/* Add / Edit modal */}
      <AdminModal
        open={modal === 'add' || modal === 'edit'}
        onClose={closeModal}
        title={modal === 'add' ? 'Tambah Hero Slide' : 'Edit Hero Slide'}
        size="lg"
      >
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}

        <div className="space-y-4">
          <ImageUploadField
            label="Gambar Background Slide"
            folder="hero"
            value={typeof form.bg === 'string' && (form.bg.startsWith('http') || form.bg.startsWith('data:')) ? form.bg : ''}
            onChange={(url) => setForm((p) => ({ ...p, bg: url }))}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Judul Utama (ID)" required hint="Teks langsung, prioritas utama">
              <input className={inputCls} value={form.titleId} onChange={set('titleId')} placeholder="Persaudaraan Muda-Mudi..." />
            </FormField>
            <FormField label="Judul Utama (EN)">
              <input className={inputCls} value={form.titleEn} onChange={set('titleEn')} placeholder="Young Buddhist Fellowship..." />
            </FormField>
            <FormField label="Subjudul (ID)">
              <input className={inputCls} value={form.subtitleId} onChange={set('subtitleId')} />
            </FormField>
            <FormField label="Subjudul (EN)">
              <input className={inputCls} value={form.subtitleEn} onChange={set('subtitleEn')} />
            </FormField>
            <FormField label="Badge (ID)">
              <input className={inputCls} value={form.badgeId} onChange={set('badgeId')} placeholder="Sejak 1998" />
            </FormField>
            <FormField label="Badge (EN)">
              <input className={inputCls} value={form.badgeEn} onChange={set('badgeEn')} placeholder="Since 1998" />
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
            <FormField label="Teks Tombol Utama (ID)">
              <input className={inputCls} value={form.ctaId} onChange={set('ctaId')} placeholder="Tentang Kami" />
            </FormField>
            <FormField label="Teks Tombol Utama (EN)">
              <input className={inputCls} value={form.ctaEn} onChange={set('ctaEn')} placeholder="About Us" />
            </FormField>
            <FormField label="Teks Tombol Kedua (ID)">
              <input className={inputCls} value={form.ctaSecondaryId} onChange={set('ctaSecondaryId')} placeholder="Lihat Event" />
            </FormField>
            <FormField label="Teks Tombol Kedua (EN)">
              <input className={inputCls} value={form.ctaSecondaryEn} onChange={set('ctaSecondaryEn')} placeholder="View Events" />
            </FormField>
            <FormField label="CTA Link" required hint="e.g. /about">
              <input className={inputCls} value={form.ctaTo} onChange={set('ctaTo')} placeholder="/about" />
            </FormField>
            <FormField label="CTA Secondary Link">
              <input className={inputCls} value={form.ctaSecondaryTo} onChange={set('ctaSecondaryTo')} placeholder="/events" />
            </FormField>
            <FormField label="Accent From" hint="Hex color">
              <div className="flex gap-2">
                <input type="color" value={form.accentFrom} onChange={set('accentFrom')} className="w-10 h-9 rounded cursor-pointer border-0 bg-transparent" />
                <input className={inputCls} value={form.accentFrom} onChange={set('accentFrom')} />
              </div>
            </FormField>
            <FormField label="Accent To" hint="Hex color">
              <div className="flex gap-2">
                <input type="color" value={form.accentTo} onChange={set('accentTo')} className="w-10 h-9 rounded cursor-pointer border-0 bg-transparent" />
                <input className={inputCls} value={form.accentTo} onChange={set('accentTo')} />
              </div>
            </FormField>
          </div>

          <details className="bg-neutral-900/40 border border-neutral-700/50 rounded-xl p-3">
            <summary className="text-xs font-medium text-neutral-400 cursor-pointer">
              Opsi Lanjutan: i18n Locale Keys (opsional untuk fallback teks)
            </summary>
            <div className="grid sm:grid-cols-2 gap-3 mt-3">
              <FormField label="Title Key" hint="e.g. home.hero.slide1.title">
                <input className={inputCls} value={form.titleKey} onChange={set('titleKey')} placeholder="home.hero.slide1.title" />
              </FormField>
              <FormField label="Badge Key">
                <input className={inputCls} value={form.badgeKey} onChange={set('badgeKey')} placeholder="home.hero.slide1.badge" />
              </FormField>
              <FormField label="Subtitle Key">
                <input className={inputCls} value={form.subtitleKey} onChange={set('subtitleKey')} />
              </FormField>
              <FormField label="Description Key">
                <input className={inputCls} value={form.descriptionKey} onChange={set('descriptionKey')} />
              </FormField>
              <FormField label="CTA Key">
                <input className={inputCls} value={form.ctaKey} onChange={set('ctaKey')} />
              </FormField>
              <FormField label="CTA Secondary Key">
                <input className={inputCls} value={form.ctaSecondaryKey} onChange={set('ctaSecondaryKey')} />
              </FormField>
            </div>
          </details>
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
      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Slide?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Slide <strong className="text-white">{deleteTarget?.titleId || deleteTarget?.titleKey}</strong> akan dihapus secara permanen.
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
