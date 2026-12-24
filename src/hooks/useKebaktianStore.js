import { useState, useEffect, useCallback } from 'react';
import {
  addDocument,
  updateDocument,
  deleteDocument,
  subscribeCollection,
} from '@/lib/firestore';

const COL_SCHEDULE = 'kebaktian_schedule';
const COL_DUTY     = 'kebaktian_duty';

function normalizeArray(arr, expectedLen) {
  const safe = Array.isArray(arr) ? arr.slice(0, expectedLen).map((v) => String(v ?? '').trim()) : [];
  while (safe.length < expectedLen) safe.push('');
  return safe;
}

export function useKebaktianStore() {
  const [schedules, setSchedules] = useState([]);
  const [duties, setDuties]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  useEffect(() => {
    let loadedSchedule = false;
    let loadedDuty     = false;

    const markDone = () => {
      if (loadedSchedule && loadedDuty) setLoading(false);
    };

    const unsubSchedule = subscribeCollection(
      COL_SCHEDULE,
      (items) => {
        const sorted = [...items].sort((a, b) =>
          String(a.date ?? '').localeCompare(String(b.date ?? ''))
        );
        setSchedules(sorted);
        setError('');
        loadedSchedule = true;
        markDone();
      },
      null,
      (err) => {
        console.error('useKebaktianStore schedule error:', err);
        setError(err?.message || 'Gagal memuat jadwal kebaktian.');
        loadedSchedule = true;
        markDone();
      }
    );

    const unsubDuty = subscribeCollection(
      COL_DUTY,
      (items) => {
        const sorted = [...items].sort((a, b) =>
          String(a.date ?? '').localeCompare(String(b.date ?? ''))
        );
        setDuties(sorted);
        setError('');
        loadedDuty = true;
        markDone();
      },
      null,
      (err) => {
        console.error('useKebaktianStore duty error:', err);
        setError(err?.message || 'Gagal memuat petugas kebaktian.');
        loadedDuty = true;
        markDone();
      }
    );

    return () => {
      unsubSchedule();
      unsubDuty();
    };
  }, []);

  // ── CRUD Jadwal Kebaktian ─────────────────────────────────────────────────
  const addSchedule = useCallback(async (data) => {
    return addDocument(COL_SCHEDULE, {
      date:     String(data.date ?? '').trim(),
      title:    String(data.title ?? '').trim(),
      time:     String(data.time ?? '').trim(),
      location: String(data.location ?? '').trim(),
      notes:    String(data.notes ?? '').trim(),
    });
  }, []);

  const updateSchedule = useCallback(async (id, data) => {
    return updateDocument(COL_SCHEDULE, id, {
      date:     String(data.date ?? '').trim(),
      title:    String(data.title ?? '').trim(),
      time:     String(data.time ?? '').trim(),
      location: String(data.location ?? '').trim(),
      notes:    String(data.notes ?? '').trim(),
    });
  }, []);

  const removeSchedule = useCallback(async (id) => {
    return deleteDocument(COL_SCHEDULE, id);
  }, []);

  // ── CRUD Petugas Kebaktian ────────────────────────────────────────────────
  const addDuty = useCallback(async (data) => {
    const date = String(data.date ?? '').trim();
    return addDocument(COL_DUTY, {
      date,
      month:           date.slice(0, 7),
      pemimpin:        String(data.pemimpin ?? '').trim(),
      pemukulGong:     String(data.pemukulGong ?? '').trim(),
      kerapihanSepatu: normalizeArray(data.kerapihanSepatu, 2),
      pelayananUmat:   normalizeArray(data.pelayananUmat, 4),
    });
  }, []);

  const updateDuty = useCallback(async (id, data) => {
    const date = String(data.date ?? '').trim();
    return updateDocument(COL_DUTY, id, {
      date,
      month:           date.slice(0, 7),
      pemimpin:        String(data.pemimpin ?? '').trim(),
      pemukulGong:     String(data.pemukulGong ?? '').trim(),
      kerapihanSepatu: normalizeArray(data.kerapihanSepatu, 2),
      pelayananUmat:   normalizeArray(data.pelayananUmat, 4),
    });
  }, []);

  const removeDuty = useCallback(async (id) => {
    return deleteDocument(COL_DUTY, id);
  }, []);

  return {
    schedules,
    duties,
    loading,
    error,
    addSchedule,
    updateSchedule,
    removeSchedule,
    addDuty,
    updateDuty,
    removeDuty,
  };
}
