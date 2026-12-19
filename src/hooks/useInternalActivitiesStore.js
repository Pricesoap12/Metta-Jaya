import { useState, useEffect, useCallback } from 'react';
import {
  addDocument,
  updateDocument,
  deleteDocument,
  subscribeCollection,
} from '@/lib/firestore';
import { db } from '@/lib/firebase';
import {
  collection, query, where, getDocs, addDoc, serverTimestamp,
} from 'firebase/firestore';

const COL_ACTIVITIES = 'internal_activities';
const COL_ATTENDANCE = 'attendance';

export function useInternalActivitiesStore() {
  const [activities, setActivities] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading]       = useState(true);

  // Subscribe realtime
  useEffect(() => {
    const unsubActs = subscribeCollection(COL_ACTIVITIES, (data) => {
      setActivities(data);
      setLoading(false);
    }, 'createdAt');

    const unsubAtt = subscribeCollection(COL_ATTENDANCE, setAttendance, 'submittedAt');

    return () => { unsubActs(); unsubAtt(); };
  }, []);

  // ── CRUD Aktivitas ────────────────────────────────────────────────────────
  const addActivity = useCallback(async (data) => {
    return addDocument(COL_ACTIVITIES, {
      title:        data.title.trim(),
      description:  data.description?.trim() || '',
      date:         data.date,
      location:     data.location?.trim() || '',
      status:       data.status ?? 'open',
      maxAttendees: Number(data.maxAttendees) || 50,
      createdBy:    data.createdBy || '',
    });
  }, []);

  const updateActivity = useCallback(async (id, patch) => {
    return updateDocument(COL_ACTIVITIES, id, patch);
  }, []);

  const removeActivity = useCallback(async (id) => {
    // Hapus semua attendance yang terkait dulu
    const q    = query(collection(db, COL_ATTENDANCE), where('activityId', '==', id));
    const snap = await getDocs(q);
    const batch = [];
    snap.forEach((d) => batch.push(deleteDocument(COL_ATTENDANCE, d.id)));
    await Promise.all(batch);
    return deleteDocument(COL_ACTIVITIES, id);
  }, []);

  // ── Attendance ────────────────────────────────────────────────────────────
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
    if (!member?.id && !member?.uid) {
      return { success: false, message: 'Sesi anggota tidak valid. Silakan login ulang.' };
    }
    const memberId = member.uid || member.id;
    const act      = activities.find((a) => a.id === activityId);

    if (!act)                  return { success: false, message: 'Aktivitas tidak ditemukan.' };
    if (act.status !== 'open') return { success: false, message: 'Pendaftaran kehadiran sudah ditutup.' };
    if (hasAttended(activityId, memberId)) {
      return { success: false, message: 'Kamu sudah mengisi kehadiran untuk aktivitas ini.' };
    }

    const currentCount = getAttendanceForActivity(activityId).length;
    if (act.maxAttendees && currentCount >= act.maxAttendees) {
      return { success: false, message: 'Kuota peserta sudah penuh.' };
    }

    return addDocument(COL_ATTENDANCE, {
      activityId,
      memberId,
      memberName:  member.name  || '',
      memberEmail: member.email || '',
      keterangan:  keterangan.trim() || '',
      submittedAt: new Date().toISOString(),
    });
  }, [activities, hasAttended, getAttendanceForActivity]);

  return {
    activities,
    attendance,
    loading,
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
