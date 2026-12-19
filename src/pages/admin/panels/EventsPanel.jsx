import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';
import { AdminTable } from '../components/AdminTable';
import { FormField, inputCls, selectCls, textareaCls } from '../components/FormField';
import { ImageUploadField } from '../components/ImageUploadField';

const EMPTY = {
  slug: '', status: 'upcoming',
  titleId: '', titleEn: '',
  descriptionId: '', descriptionEn: '',
  date: '', timeId: '', timeEn: '',
  locationId: '', locationEn: '',
  image: null, imageAltId: '', imageAltEn: '',
  registrationUrl: null,
};

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const STATUS_OPTIONS = [
  { value: 'upcoming',  label: 'Upcoming'  },
  { value: 'ongoing',   label: 'Ongoing'   },
  { value: 'past',      label: 'Past'      },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE = {
  upcoming:  'bg-emerald-500/15 text-emerald-400',
  ongoing:   'bg-blue-500/15 text-blue-400',
  past:      'bg-neutral-500/15 text-neutral-400',
  cancelled: 'bg-red-500/15 text-red-400',
};

export function EventsPanel({ events }) {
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
    const slug = (form.slug || toSlug(form.titleId || '')).trim();
    if (!form.titleId.trim()) {
      setFormError('Nama Event (ID) wajib diisi.');
      return;
    }
    if (!form.date) {
      setFormError('Tanggal event wajib diisi.');
      return;
    }
    if (!slug) {
      setFormError('Slug event wajib diisi.');
      return;
    }

    setSaving(true);
    const payload = { ...form, slug };
    const res = modal === 'add'
      ? await events.add(payload)
      : await events.update(editId, payload);
    setSaving(false);

    if (res && !res.success) {
      setFormError(res.message || 'Gagal menyimpan event.');
      return;
    }
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await events.remove(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const columns = [
    { key: 'id', label: '#' },
    { key: 'status', label: 'Status', render: (v) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[v] ?? ''}`}>{v}</span>
    )},
    { key: 'titleId', label: 'Nama Event' },
    { key: 'date',    label: 'Tanggal'    },
    { key: 'locationId', label: 'Lokasi'  },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Events</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {events.items.filter((e) => e.status === 'upcoming').length} upcoming ·{' '}
            {events.items.filter((e) => e.status === 'past').length} past
          </p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition">
          <Plus className="w-4 h-4" /> Tambah Event
        </button>
      </div>

      <AdminTable columns={columns} rows={events.items} onEdit={openEdit} onDelete={setDeleteTarget} emptyMessage="Belum ada event." />

      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal} title={modal === 'add' ? 'Tambah Event' : 'Edit Event'} size="lg">
        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">
            {formError}
          </div>
        )}
        <div className="space-y-4">
          <ImageUploadField
            label="Poster / Gambar Event"
            folder="events"
            value={form.image}
            onChange={(url) => setForm((p) => ({ ...p, image: url }))}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Nama Event (ID)" required>
              <input className={inputCls} value={form.titleId} onChange={set('titleId')} />
            </FormField>
            <FormField label="Nama Event (EN)">
              <input className={inputCls} value={form.titleEn} onChange={set('titleEn')} />
            </FormField>
            <FormField label="Slug" hint="Otomatis dari nama event jika kosong">
              <input className={inputCls} value={form.slug} onChange={set('slug')} placeholder="nama-event" />
            </FormField>
            <FormField label="Status" required>
              <select className={selectCls} value={form.status} onChange={set('status')}>
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Tanggal" required>
              <input type="date" className={inputCls} value={form.date} onChange={set('date')} />
            </FormField>
            <FormField label="Waktu (ID)" hint="e.g. 08.00 – 12.00 WIB">
              <input className={inputCls} value={form.timeId} onChange={set('timeId')} placeholder="08.00 – 12.00 WIB" />
            </FormField>
            <FormField label="Lokasi (ID)">
              <input className={inputCls} value={form.locationId} onChange={set('locationId')} />
            </FormField>
            <FormField label="Lokasi (EN)">
              <input className={inputCls} value={form.locationEn} onChange={set('locationEn')} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Deskripsi (ID)">
                <textarea className={textareaCls} rows={3} value={form.descriptionId} onChange={set('descriptionId')} />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="Deskripsi (EN)">
                <textarea className={textareaCls} rows={3} value={form.descriptionEn} onChange={set('descriptionEn')} />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField label="URL Registrasi" hint="Kosongkan jika tidak ada">
                <input className={inputCls} value={form.registrationUrl ?? ''} onChange={(e) => setForm((p) => ({ ...p, registrationUrl: e.target.value || null }))} placeholder="https://forms.gle/..." />
              </FormField>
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

      <AdminModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Event?" size="sm">
        <p className="text-sm text-neutral-300 mb-6">
          Event <strong className="text-white">{deleteTarget?.titleId}</strong> akan dihapus.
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
