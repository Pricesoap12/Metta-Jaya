import { useState, useCallback } from 'react';

const ACTIVITIES_KEY = 'pmvmj-internal-activities';
const ATTENDANCE_KEY = 'pmvmj-attendance';
const SEED_DONE_KEY  = 'pmvmj-activities-seeded';

const SEED_ACTIVITIES = [
  {
    id:           1,
    title:        'Kunjungan Kerja ke Vihara Dharma Bhakti',
    description:  'Kunjungan kerja dan studi banding ke Vihara Dharma Bhakti Jakarta.',
    date:         '2025-10-15',
    location:     'Vihara Dharma Bhakti, Jakarta',
    status:       'open',
    maxAttendees: 30,
    createdBy:    'ketua_umum',
    createdAt:    '2025-09-01T00:00:00.000Z',
  },
  {
    id:           2,
    title:        'Rapat Bulanan Oktober 2025',
    description:  'Rapat koordinasi bulanan seluruh anggota PMV.',
    date:         '2025-10-05',
    location:     'Aula Vihara Metta Jaya',
    status:       'open',
    maxAttendees: 50,
    createdBy:    'sekretaris',
    createdAt:    '2025-09-01T00:00:00.000Z',
  },
  {
    id:           3,
    title:        'Pelatihan Kepemimpinan PMV 2025',
    description:  'Program pelatihan kepemimpinan intensif.',
    date:         '2025-08-20',
    location:     'Villa Puncak',
    status:       'closed',
    maxAttendees: 20,
    createdBy:    'ketua_umum',
    createdAt:    '2025-08-01T00:00:00.000Z',
  },
];

function loadActivities() {
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY);
    if (raw) return JSON.parse(raw);
    if (!localStorage.getItem(SEED_DONE_KEY)) {
      localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(SEED_ACTIVITIES));
      localStorage.setItem(SEED_DONE_KEY, 'true');
      return SEED_ACTIVITIES;
    }
    return [];
  } catch {
    return SEED_ACTIVITIES;
  }
}

function loadAttendance() {
  try {
    const raw = localStorage.getItem(ATTENDANCE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useInternalActivitiesStore() {
  const [activities, setActivities] = useState(loadActivities);
  const [attendance, setAttendance] = useState(loadAttendance);

  const addActivity = useCallback(async (data) => {
    const list = loadActivities();
    const id = Math.max(0, ...list.map((a) => Number(a.id) || 0)) + 1;
    const newItem = {
      id,
      title:        data.title.trim(),
      description:  data.description?.trim() || '',
      date:         data.date,
      location:     data.location?.trim() || '',
      status:       data.status ?? 'open',
      maxAttendees: Number(data.maxAttendees) || 50,
      createdBy:    data.createdBy || '',
      createdAt:    new Date().toISOString(),
    };
    const next = [newItem, ...list];
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(next));
    setActivities(next);
    return { success: true };
  }, []);

  const updateActivity = useCallback(async (id, patch) => {
    const next = loadActivities().map((a) => (
      a.id === id
        ? {
            ...a,
            ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
            ...(patch.description !== undefined ? { description: patch.description?.trim() || '' } : {}),
            ...(patch.date !== undefined ? { date: patch.date } : {}),
            ...(patch.location !== undefined ? { location: patch.location?.trim() || '' } : {}),
            ...(patch.status !== undefined ? { status: patch.status } : {}),
            ...(patch.maxAttendees !== undefined ? { maxAttendees: Number(patch.maxAttendees) || 50 } : {}),
          }
        : a
    ));
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(next));
    setActivities(next);
    return { success: true };
  }, []);

  const removeActivity = useCallback(async (id) => {
    const nextActs = loadActivities().filter((a) => a.id !== id);
    const nextAtt  = loadAttendance().filter((r) => r.activityId !== id);
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(nextActs));
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(nextAtt));
    setActivities(nextActs);
    setAttendance(nextAtt);
    return { success: true };
  }, []);

  const hasAttended = useCallback((activityId, memberId) => {
    return attendance.some(
      (r) => r.activityId === activityId && String(r.memberId) === String(memberId)
    );
  }, [attendance]);

  const getAttendanceForActivity = useCallback((activityId) => {
    return attendance.filter((r) => r.activityId === activityId);
  }, [attendance]);

  const getAttendanceForMember = useCallback((memberId) => {
    return attendance.filter((r) => String(r.memberId) === String(memberId));
  }, [attendance]);

  const submitAttendance = useCallback(async (activityId, member, keterangan = '') => {
    if (!member?.id) {
      return { success: false, message: 'Sesi anggota tidak valid. Silakan login ulang.' };
    }
    const act = activities.find((a) => a.id === activityId);
    if (!act) {
      return { success: false, message: 'Aktivitas tidak ditemukan.' };
    }
    if (act.status !== 'open') {
      return { success: false, message: 'Pendaftaran kehadiran untuk aktivitas ini sudah ditutup.' };
    }
    if (hasAttended(activityId, member.id)) {
      return { success: false, message: 'Kamu sudah mengisi kehadiran untuk aktivitas ini.' };
    }
    const currentCount = getAttendanceForActivity(activityId).length;
    if (act.maxAttendees && currentCount >= act.maxAttendees) {
      return { success: false, message: 'Kuota peserta untuk aktivitas ini sudah penuh.' };
    }

    const list = loadAttendance();
    const id = Math.max(0, ...list.map((r) => Number(r.id) || 0)) + 1;
    const record = {
      id,
      activityId,
      memberId:    member.id,
      memberName:  member.name,
      memberEmail: member.email,
      keterangan:  keterangan.trim() || '',
      submittedAt: new Date().toISOString(),
    };
    const next = [...list, record];
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(next));
    setAttendance(next);
    return { success: true };
  }, [activities, hasAttended, getAttendanceForActivity]);

  return {
    activities,
    attendance,
    loading: false,
    error: null,
    addActivity,
    updateActivity,
    removeActivity,
    hasAttended,
    submitAttendance,
    getAttendanceForActivity,
    getAttendanceForMember,
  };
}
