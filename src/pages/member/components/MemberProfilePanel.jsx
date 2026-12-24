import { useMemo, useState } from 'react';
import {
  User, Mail, Phone, Cake, Users, Calendar, ShieldCheck,
  Pencil, KeyRound, CheckCircle2, AlertCircle, Loader2,
  ClipboardCheck, CalendarDays, ArrowRight, Clock, MapPin, Sparkles, X, Save,
} from 'lucide-react';
import { useMemberAuth } from '@/contexts/MemberAuthContext';

function formatIdDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? new Date(`${dateStr}T00:00:00`)
    : new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

function calcAge(birthDate) {
  if (!birthDate) return null;
  const dob = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age -= 1;
  return age >= 0 ? age : null;
}

function calcTenure(joinedAt) {
  if (!joinedAt) return 'Baru bergabung';
  const start = new Date(`${joinedAt}T00:00:00`);
  if (Number.isNaN(start.getTime())) return '—';
  const now = new Date();
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (months < 1) return 'Baru bergabung';
  if (months < 12) return `${months} bulan`;
  const years = Math.floor(months / 12);
  const rem   = months % 12;
  return rem > 0 ? `${years} thn ${rem} bln` : `${years} tahun`;
}

function getDutyRolesForMember(duty, memberName) {
  const target = String(memberName ?? '').trim().toLowerCase();
  if (!target) return [];
  const roles = [];
  const matches = (val) => String(val ?? '').trim().toLowerCase().includes(target);

  if (matches(duty.pemimpin)) roles.push('Pemimpin Kebaktian');
  if (matches(duty.pemukulGong)) roles.push('Pemukul Gong');
  if (Array.isArray(duty.kerapihanSepatu) && duty.kerapihanSepatu.some(matches)) {
    roles.push('Kerapihan Sepatu');
  }
  if (Array.isArray(duty.pelayananUmat) && duty.pelayananUmat.some(matches)) {
    roles.push('Pelayanan Umat');
  }
  return roles;
}

const fieldInputCls =
  'w-full bg-neutral-900/70 border border-neutral-600 rounded-xl px-3.5 py-2.5 text-sm text-white ' +
  'placeholder-neutral-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition';

export function MemberProfilePanel({
  member,
  schedules = [],
  duties = [],
  activities = [],
  myAttendance = [],
  onNavigateTab,
}) {
  const { updateOwnProfile } = useMemberAuth();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    name:      member?.name      ?? '',
    phone:     member?.phone     ?? '',
    birthDate: member?.birthDate ?? '',
    gender:    member?.gender    ?? '',
  });

  const todayKey    = new Date().toISOString().slice(0, 10);
  const monthPrefix = todayKey.slice(0, 7);

  const monthScheduleCount = useMemo(
    () => schedules.filter((s) => String(s.date ?? '').startsWith(monthPrefix)).length,
    [schedules, monthPrefix]
  );

  const nextSchedule = useMemo(
    () => schedules.find((s) => String(s.date ?? '') >= todayKey) ?? null,
    [schedules, todayKey]
  );

  const myUpcomingDuties = useMemo(() => {
    return duties
      .filter((d) => String(d.date ?? '') >= todayKey)
      .map((d) => ({ ...d, myRoles: getDutyRolesForMember(d, member?.name) }))
      .filter((d) => d.myRoles.length > 0)
      .slice(0, 3);
  }, [duties, todayKey, member?.name]);

  const recentAttendance = useMemo(
    () => [...myAttendance].slice(0, 3),
    [myAttendance]
  );

  const age    = calcAge(member?.birthDate);
  const tenure = calcTenure(member?.joinedAt);
  const shortId = member?.uid ? member.uid.slice(0, 8).toUpperCase() : '—';

  const startEdit = () => {
    setForm({
      name:      member?.name      ?? '',
      phone:     member?.phone     ?? '',
      birthDate: member?.birthDate ?? '',
      gender:    member?.gender    ?? '',
    });
    setFeedback({ type: '', text: '' });
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setFeedback({ type: '', text: '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFeedback({ type: 'error', text: 'Nama lengkap wajib diisi.' });
      return;
    }
    setSaving(true);
    setFeedback({ type: '', text: '' });
    const res = await updateOwnProfile(form);
    setSaving(false);
    if (!res.success) {
      setFeedback({ type: 'error', text: res.message || 'Gagal memperbarui profil.' });
      return;
    }
    setEditing(false);
    setFeedback({ type: 'success', text: 'Profil berhasil diperbarui.' });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4000);
  };

  const infoItems = [
    { icon: User,        label: 'Nama Lengkap',   value: member?.name || '—' },
    { icon: Mail,        label: 'Email',          value: member?.email || '—' },
    { icon: Phone,       label: 'No. Telepon',    value: member?.phone || 'Belum diisi' },
    {
      icon: Cake,
      label: 'Tanggal Lahir',
      value: member?.birthDate
        ? `${formatIdDate(member.birthDate)}${age !== null ? ` (${age} tahun)` : ''}`
        : 'Belum diisi',
    },
    { icon: Users,       label: 'Jenis Kelamin',  value: member?.gender || 'Belum diisi' },
    { icon: Calendar,    label: 'Bergabung Sejak', value: formatIdDate(member?.joinedAt) },
    { icon: ShieldCheck, label: 'Role',           value: member?.role?.replace(/_/g, ' ') || 'anggota pmv', capitalize: true },
    { icon: Sparkles,    label: 'ID Anggota',     value: `PMV-${shortId}` },
  ];

  const stats = [
    {
      label: 'Total Kehadiran',
      value: myAttendance.length,
      sub: 'aktivitas diikuti',
      icon: ClipboardCheck,
      color: 'bg-emerald-500/15 text-emerald-400',
      onClick: () => onNavigateTab?.('aktivitas'),
    },
    {
      label: 'Kebaktian Bulan Ini',
      value: monthScheduleCount,
      sub: 'jadwal terjadwal',
      icon: CalendarDays,
      color: 'bg-amber-500/15 text-amber-400',
      onClick: () => onNavigateTab?.('jadwal'),
    },
    {
      label: 'Tugas Kebaktian',
      value: myUpcomingDuties.length,
      sub: myUpcomingDuties.length > 0 ? 'jadwal mendatang' : 'belum ada jadwal',
      icon: Users,
      color: 'bg-sky-500/15 text-sky-400',
      onClick: () => onNavigateTab?.('petugas'),
    },
    {
      label: 'Masa Bergabung',
      value: tenure,
      sub: member?.joinedAt ? `sejak ${formatIdDate(member.joinedAt)}` : 'anggota PMVMJ',
      icon: Clock,
      color: 'bg-purple-500/15 text-purple-400',
      onClick: null,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Feedback banner */}
      {feedback.text && (
        <div className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm border ${
          feedback.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          {feedback.type === 'success'
            ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Hero Profile Banner */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-3xl overflow-hidden shadow-xl">
        {/* Top cover banner */}
        <div className="h-28 sm:h-36 bg-gradient-to-r from-amber-600/40 via-yellow-500/25 to-stone-900 relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fbbf24 1px, transparent 0)', backgroundSize: '24px 24px' }}
            aria-hidden="true"
          />
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />
          <div className="absolute left-6 bottom-4 hidden sm:flex items-center gap-2 text-xs text-amber-200/80 font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            Persaudaraan Muda Mudi Vihara Metta Jaya
          </div>
        </div>

        {/* Identity bar */}
        <div className="px-6 sm:px-8 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-2">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-400 flex items-center justify-center ring-4 ring-neutral-800 shadow-xl">
                  <span className="text-neutral-900 font-black text-4xl">
                    {String(member?.name || 'A').charAt(0).toUpperCase()}
                  </span>
                </div>
                <span
                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ring-4 ring-neutral-800 ${
                    member?.status === 'inactive' ? 'bg-red-500' : 'bg-emerald-500'
                  }`}
                  title={member?.status === 'inactive' ? 'Tidak aktif' : 'Aktif'}
                />
              </div>

              <div className="pt-1 sm:pb-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-2xl font-bold text-white truncate">{member?.name || 'Anggota PMV'}</h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    {member?.status === 'inactive' ? 'Nonaktif' : 'Aktif'}
                  </span>
                </div>
                <p className="text-sm text-neutral-400 mt-0.5 truncate">{member?.email}</p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-neutral-500">
                  <span className="capitalize font-medium text-amber-400/90">
                    {member?.role?.replace(/_/g, ' ') || 'anggota pmv'}
                  </span>
                  <span>•</span>
                  <span>ID: <span className="text-neutral-300 font-mono">PMV-{shortId}</span></span>
                  <span>•</span>
                  <span>Bergabung {formatIdDate(member?.joinedAt)}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-shrink-0 sm:pb-1">
              {!editing && (
                <button
                  type="button"
                  onClick={startEdit}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-xs sm:text-sm transition"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Profil
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigateTab?.('password')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-700 hover:bg-neutral-600 text-neutral-200 font-medium text-xs sm:text-sm transition"
              >
                <KeyRound className="w-3.5 h-3.5" /> Ganti Password
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          const Tag = s.onClick ? 'button' : 'div';
          return (
            <Tag
              key={s.label}
              type={s.onClick ? 'button' : undefined}
              onClick={s.onClick || undefined}
              className={`bg-neutral-800 border border-neutral-700 rounded-2xl p-5 text-left transition ${
                s.onClick ? 'hover:border-amber-500/40 hover:bg-neutral-800/80 cursor-pointer' : ''
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-white leading-tight">{s.value}</p>
              <p className="text-xs font-medium text-neutral-300 mt-1">{s.label}</p>
              <p className="text-[11px] text-neutral-500 mt-0.5 truncate">{s.sub}</p>
            </Tag>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Personal Info / Edit Form */}
        <div className="lg:col-span-2 bg-neutral-800 border border-neutral-700 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-neutral-700/60">
            <div>
              <h3 className="text-base font-bold text-white">
                {editing ? 'Edit Informasi Pribadi' : 'Informasi Pribadi'}
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                {editing
                  ? 'Perbarui data dasar kamu. Perubahan email/role hanya dapat dilakukan oleh Admin/Ketua.'
                  : 'Detail identitas keanggotaan yang tersimpan di sistem PMVMJ.'}
              </p>
            </div>
            {!editing ? (
              <button
                type="button"
                onClick={startEdit}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 transition"
              >
                <Pencil className="w-3.5 h-3.5" /> Ubah
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEdit}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-700 transition"
                aria-label="Batal edit"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Nama Lengkap <span className="text-red-400">*</span>
                  </label>
                  <input
                    className={fieldInputCls}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Nama lengkap kamu"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    No. Telepon / WhatsApp
                  </label>
                  <input
                    className={fieldInputCls}
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    className={fieldInputCls}
                    value={form.birthDate}
                    onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                    Jenis Kelamin
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Laki-laki', 'Perempuan'].map((g) => (
                      <label
                        key={g}
                        className={`flex items-center justify-center py-2.5 rounded-xl border cursor-pointer text-xs font-semibold transition ${
                          form.gender === g
                            ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                            : 'border-neutral-600 bg-neutral-900/50 text-neutral-400 hover:border-neutral-500'
                        }`}
                      >
                        <input
                          type="radio"
                          name="profile-gender"
                          value={g}
                          checked={form.gender === g}
                          onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                          className="sr-only"
                        />
                        {g}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-neutral-700/60">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-white transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-xs sm:text-sm transition inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {infoItems.map(({ icon: Icon, label, value, capitalize }) => (
                <div
                  key={label}
                  className="bg-neutral-900/45 border border-neutral-700/50 rounded-xl p-4 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-neutral-500 uppercase tracking-wider font-medium">{label}</p>
                    <p className={`text-sm font-medium text-neutral-100 mt-0.5 break-words ${capitalize ? 'capitalize' : ''}`}>
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Highlights */}
        <div className="space-y-5">
          {/* Next Kebaktian */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-amber-400" /> Kebaktian Terdekat
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab?.('jadwal')}
                className="text-xs text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
              >
                Kalender <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {nextSchedule ? (
              <div className="bg-amber-500/[0.07] border border-amber-500/20 rounded-xl p-4 space-y-1.5">
                <p className="text-sm font-semibold text-white">{nextSchedule.title || 'Kebaktian'}</p>
                <p className="text-xs text-amber-300 font-medium">{formatIdDate(nextSchedule.date)}</p>
                <div className="flex flex-wrap gap-3 text-xs text-neutral-400 pt-1">
                  {nextSchedule.time && (
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-amber-400" /> {nextSchedule.time}</span>
                  )}
                  {nextSchedule.location && (
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-amber-400" /> {nextSchedule.location}</span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-neutral-500 py-2">Belum ada jadwal kebaktian mendatang.</p>
            )}
          </div>

          {/* My Upcoming Duties */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-400" /> Tugas Saya
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab?.('petugas')}
                className="text-xs text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
              >
                Lihat Tabel <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {myUpcomingDuties.length === 0 ? (
              <p className="text-xs text-neutral-500 py-2">
                Nama kamu belum tercantum di jadwal petugas kebaktian mendatang.
              </p>
            ) : (
              <div className="space-y-2.5">
                {myUpcomingDuties.map((d) => (
                  <div key={d.id} className="bg-neutral-900/50 border border-neutral-700/60 rounded-xl p-3">
                    <p className="text-xs font-semibold text-amber-400">{formatIdDate(d.date)}</p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {d.myRoles.map((r) => (
                        <span key={r} className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/15 text-sky-300">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Attendance */}
          <div className="bg-neutral-800 border border-neutral-700 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-emerald-400" /> Kehadiran Terbaru
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab?.('aktivitas')}
                className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
              >
                Semua <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {recentAttendance.length === 0 ? (
              <p className="text-xs text-neutral-500 py-2">Belum ada riwayat kehadiran aktivitas internal.</p>
            ) : (
              <div className="space-y-2">
                {recentAttendance.map((r) => {
                  const act = activities.find((a) => a.id === r.activityId);
                  return (
                    <div key={r.id} className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-neutral-700/40 last:border-b-0">
                      <span className="text-neutral-200 truncate">{act?.title ?? 'Aktivitas'}</span>
                      <span className="text-neutral-500 flex-shrink-0">
                        {r.submittedAt ? new Date(r.submittedAt).toLocaleDateString('id-ID') : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
