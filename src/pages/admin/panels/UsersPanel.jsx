import { useState, useCallback } from 'react';
import { Plus, Shield, Eye, EyeOff, RefreshCw, Info, Loader2, AlertCircle } from 'lucide-react';
import { AdminModal } from '../components/AdminModal';
import { AdminTable } from '../components/AdminTable';
import { FormField, inputCls, selectCls } from '../components/FormField';

// Bug Fix #5: Jangan hardcode email fiktif — tampilkan role saja tanpa email palsu
// Email dan nama asli staff dikelola di Firebase Auth, bukan di sini
const STAFF_DISPLAY = [
  { id: 's1', name: 'Super Admin',  email: '(superadmin)', role: 'superadmin', status: 'active', joinedAt: '—', _type: 'staff' },
  { id: 'p1', name: 'Ketua Umum',   email: '(ketua umum)', role: 'ketua_umum', status: 'active', joinedAt: '—', _type: 'pengurus' },
  { id: 'p2', name: 'Sekretaris',   email: '(sekretaris)', role: 'sekretaris', status: 'active', joinedAt: '—', _type: 'pengurus' },
];

const ROLES    = ['anggota_pmv', 'member', 'moderator'];
const STATUSES = ['active', 'inactive'];

const EMPTY_FORM = {
  name: '', email: '', password: '', phone: '',
  birthDate: '', gender: '', role: 'anggota_pmv',
  status: 'active', joinedAt: new Date().toISOString().slice(0, 10),
};

const ROLE_BADGE = {
  superadmin:  'bg-amber-500/15 text-amber-400',
  ketua_umum:  'bg-emerald-500/15 text-emerald-400',
  sekretaris:  'bg-sky-500/15 text-sky-400',
  anggota_pmv: 'bg-violet-500/15 text-violet-400',
  moderator:   'bg-blue-500/15 text-blue-400',
  member:      'bg-neutral-500/15 text-neutral-400',
};

const STATUS_BADGE = {
  active:   'bg-emerald-500/15 text-emerald-400',
  inactive: 'bg-red-500/15 text-red-400',
};

function PasswordField({ value, onChange }) {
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

export function UsersPanel({ users }) {
  // Pakai CRUD dari store (sudah include auto-refresh)
  const addMemberByAdmin    = users?.add    ?? (() => ({ success: false }));
  const updateMemberByAdmin = users?.update ?? (() => ({ success: false }));
  const removeMemberByAdmin = users?.remove ?? (() => ({ success: false }));
  const dbMembers      = users?.items   ?? [];
  const loadingMembers = users?.loading ?? false;
  const membersError   = users?.error   ?? '';

  const fetchMembers = useCallback(async () => {
    await users?.refresh?.();
  }, [users]);

  const [modal,         setModal]         = useState(null);
  const [form,          setForm]          = useState(EMPTY_FORM);
  const [editMemberId,  setEditMemberId]  = useState(null);
  const [deleteTarget,  setDeleteTarget]  = useState(null);
  const [deleteError,   setDeleteError]   = useState('');
  const [formError,     setFormError]     = useState('');
  const [saving,        setSaving]        = useState(false);
  const [deleting,      setDeleting]      = useState(false);
  const [search,        setSearch]        = useState('');
  const [viewTab,       setViewTab]       = useState('all');

  const fromMembers = dbMembers.map((m) => ({ ...m, _type: 'member' }));
  const allUsers    = [...fromMembers, ...STAFF_DISPLAY];

  const tabFiltered = viewTab === 'anggota'
    ? allUsers.filter((u) => u._type === 'member')
    : viewTab === 'pengurus'
    ? allUsers.filter((u) => u._type !== 'member')
    : allUsers;

  const filtered = tabFiltered.filter((u) =>
    String(u.name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    String(u.email ?? '').toLowerCase().includes(search.toLowerCase())
  );

  // ── Handlers ──────────────────────────────────────────────────────────────
  const set = (k) => (e) => { setForm((p) => ({ ...p, [k]: e.target.value })); setFormError(''); };
  const openAdd  = () => { setForm(EMPTY_FORM); setFormError(''); setModal('add'); };
  const closeModal = () => { setModal(null); setEditMemberId(null); setFormError(''); };

  const openEdit = (row) => {
    if (row._type !== 'member') { setForm(row); setModal('view-staff'); return; }
    setFormError('');
    setForm({
      name: row.name, email: row.email, password: '',
      phone: row.phone ?? '', birthDate: row.birthDate ?? '',
      gender: row.gender ?? '', role: row.role || 'anggota_pmv',
      status: row.status || 'active', joinedAt: row.joinedAt || new Date().toISOString().slice(0, 10),
    });
    setEditMemberId(row.id);
    setModal('edit');
  };

  const save = async () => {
    if (!form.name.trim() || !form.email.trim()) { setFormError('Nama dan email wajib diisi.'); return; }
    const normalizedEmail = form.email.trim().toLowerCase();
    setSaving(true);

    if (modal === 'add') {
      if (!form.password || form.password.length < 6) { setFormError('Password minimal 6 karakter.'); setSaving(false); return; }
      const emailExists = dbMembers.some(
        (m) => String(m.email ?? '').trim().toLowerCase() === normalizedEmail
      );
      if (emailExists) {
        setFormError(`Email "${normalizedEmail}" sudah terdaftar.`);
        setSaving(false);
        return;
      }
      const r = await addMemberByAdmin({ ...form, email: normalizedEmail, role: form.role || 'anggota_pmv' });
      if (!r.success) { setFormError(r.message); setSaving(false); return; }
    } else {
      const patch = {
        name: form.name, phone: form.phone, birthDate: form.birthDate,
        gender: form.gender, role: form.role, status: form.status, joinedAt: form.joinedAt,
      };
      if (form.password) {
        if (form.password.length < 6) { setFormError('Password minimal 6 karakter.'); setSaving(false); return; }
        patch.password = form.password;
      }
      const r = await updateMemberByAdmin(editMemberId, patch);
      if (!r?.success) { setFormError(r?.message ?? 'Gagal menyimpan.'); setSaving(false); return; }
    }

    // Daftar anggota diperbarui otomatis via realtime listener di useAdminStore
    setSaving(false);
    closeModal();
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleteTarget._type !== 'member') return;
    setDeleting(true);
    setDeleteError('');
    const r = await removeMemberByAdmin(deleteTarget.id);
    setDeleting(false);
    if (!r?.success) {
      setDeleteError(r?.message ?? 'Gagal menghapus anggota.');
      return;
    }
    setDeleteTarget(null);
  };

  const columns = [
    { key: 'name', label: 'Pengguna', render: (v, row) => (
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
    { key: 'role', label: 'Role', render: (v) => (
      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium w-fit ${ROLE_BADGE[v] ?? 'bg-neutral-700 text-neutral-300'}`}>
        {v === 'superadmin' && <Shield className="w-3 h-3" />}
        {v?.replace(/_/g, ' ')}
      </span>
    )},
    { key: 'status', label: 'Status', render: (v) => (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[v] ?? ''}`}>{v}</span>
    )},
    { key: 'joinedAt', label: 'Bergabung' },
  ];

  const totalActive  = allUsers.filter((u) => u.status === 'active').length;
  const anggotaCount = fromMembers.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Kelola Pengguna</h2>
          <p className="text-xs text-neutral-400 mt-0.5">{totalActive} aktif · {allUsers.length} total</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchMembers}
            className="p-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-400 hover:text-white transition" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loadingMembers ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition">
            <Plus className="w-4 h-4" /> Tambah Anggota
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2.5 bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-3 text-xs text-amber-400/80">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <span>Anggota PMV tidak bisa mendaftar sendiri. Akun dibuat melalui panel ini atau oleh Ketua Umum.</span>
      </div>

      <div className="flex bg-neutral-800 border border-neutral-700 rounded-xl p-1 gap-1">
        {[
          { id: 'all',      label: 'Semua',    count: allUsers.length     },
          { id: 'anggota',  label: 'Anggota',  count: anggotaCount        },
          { id: 'pengurus', label: 'Staff & Pengurus', count: STAFF_DISPLAY.length },
        ].map(({ id, label, count }) => (
          <button key={id} onClick={() => setViewTab(id)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              viewTab === id ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'
            }`}>
            {label}
            <span className={`px-1.5 py-0.5 rounded-full text-xs ${viewTab === id ? 'bg-neutral-600 text-neutral-300' : 'bg-neutral-700/50 text-neutral-600'}`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      <input className={inputCls} placeholder="Cari nama atau email..."
        value={search} onChange={(e) => setSearch(e.target.value)} />

      {membersError && (
        <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-xs text-red-400">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{membersError}</span>
        </div>
      )}

      {loadingMembers ? (
        <div className="flex items-center justify-center py-12 text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Memuat data anggota...</span>
        </div>
      ) : (
        <AdminTable columns={columns} rows={filtered}
          onEdit={openEdit}
          onDelete={(row) => (row._type !== 'member') ? null : (setDeleteError(''), setDeleteTarget(row))}
          emptyMessage="Tidak ada pengguna yang cocok." />
      )}

      {/* Add / Edit modal */}
      <AdminModal open={modal === 'add' || modal === 'edit'} onClose={closeModal}
        title={modal === 'add' ? 'Tambah Anggota PMV' : 'Edit Anggota'} size="lg">
        {formError && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-sm">{formError}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <FormField label="Nama Lengkap" required>
              <input className={inputCls} value={form.name} onChange={set('name')} placeholder="Nama lengkap anggota" />
            </FormField>
          </div>
          <FormField label="Email" required>
            <input type="email" className={inputCls} value={form.email} onChange={set('email')}
              placeholder="email@anggota.com" disabled={modal === 'edit'} />
          </FormField>
          <FormField label={modal === 'add' ? 'Password' : 'Password Baru'} required={modal === 'add'}
            hint={modal === 'edit' ? 'Kosongkan jika tidak diubah' : 'Min. 6 karakter'}>
            <PasswordField value={form.password} onChange={set('password')} />
          </FormField>
          <FormField label="No. Telepon">
            <input className={inputCls} value={form.phone} onChange={set('phone')} placeholder="08xxxxxxxxxx" />
          </FormField>
          <FormField label="Tanggal Lahir">
            <input type="date" className={inputCls} value={form.birthDate} onChange={set('birthDate')} />
          </FormField>
          <FormField label="Jenis Kelamin">
            <div className="flex gap-2">
              {['Laki-laki', 'Perempuan'].map((g) => (
                <label key={g} className={`flex-1 flex items-center justify-center py-2.5 rounded-xl border cursor-pointer text-xs transition ${
                  form.gender === g ? 'border-amber-500/50 bg-amber-500/10 text-amber-300' : 'border-neutral-600 bg-neutral-700/30 text-neutral-400 hover:border-neutral-500'
                }`}>
                  <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={set('gender')} className="sr-only" />
                  {g}
                </label>
              ))}
            </div>
          </FormField>
          <FormField label="Tanggal Bergabung">
            <input type="date" className={inputCls} value={form.joinedAt} onChange={set('joinedAt')} />
          </FormField>
          <FormField label="Role">
            <select className={`${selectCls} bg-neutral-700/50`} value={form.role} onChange={set('role')}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </FormField>
          <FormField label="Status">
            <select className={`${selectCls} bg-neutral-700/50`} value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </FormField>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
          <button onClick={save} disabled={saving}
            className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition flex items-center gap-2 disabled:opacity-60">
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {modal === 'add' ? 'Tambah Anggota' : 'Simpan'}
          </button>
        </div>
      </AdminModal>

      {/* Staff/Pengurus view-only */}
      <AdminModal open={modal === 'view-staff'} onClose={closeModal} title="Akun Staff & Pengurus" size="sm">
        <div className="space-y-3 text-sm">
          {[['Nama', form.name], ['Akun', form.email], ['Role', form.role?.replace(/_/g, ' ')], ['Status', form.status], ['Bergabung', form.joinedAt]].map(([label, value]) => (
            <div key={label} className="flex gap-3">
              <span className="w-28 text-neutral-500 flex-shrink-0">{label}</span>
              <span className="text-neutral-200">{value || '—'}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-3 text-xs text-amber-400/80 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          Akun staff dan pengurus dikelola melalui autentikasi internal dashboard.
        </div>
        <div className="flex justify-end mt-5">
          <button onClick={closeModal} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Tutup</button>
        </div>
      </AdminModal>

      {/* Delete confirm */}
      <AdminModal open={!!deleteTarget} onClose={() => { setDeleteTarget(null); setDeleteError(''); }} title="Hapus Anggota?" size="sm">
        {deleteError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-red-400 text-xs">
            {deleteError}
          </div>
        )}
        <p className="text-sm text-neutral-300 mb-2">Anggota <strong className="text-white">{deleteTarget?.name}</strong> akan dihapus dari database.</p>
        <p className="text-xs text-neutral-500 mb-6">Mereka tidak akan bisa login setelah dihapus.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => { setDeleteTarget(null); setDeleteError(''); }} className="px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-white transition">Batal</button>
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
