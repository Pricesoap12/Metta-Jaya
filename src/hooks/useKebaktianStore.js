import { useState, useEffect, useCallback } from 'react';
import {
  addDocument,
  updateDocument,
  deleteDocument,
  subscribeCollection,
} from '@/lib/firestore';

const COL_SCHEDULE = 'kebaktian_schedule';
const COL_DUTY     = 'kebaktian_duty';
const COL_REPORT   = 'kebaktian_report';

function normalizeArray(arr, expectedLen) {
  const safe = Array.isArray(arr) ? arr.slice(0, expectedLen).map((v) => String(v ?? '').trim()) : [];
  while (safe.length < expectedLen) safe.push('');
  return safe;
}

export function useKebaktianStore() {
  const [schedules, setSchedules] = useState([]);
  const [duties, setDuties]       = useState([]);
  const [reports, setReports]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  useEffect(() => {
    let loadedSchedule = false;
    let loadedDuty     = false;
    let loadedReport   = false;

    const markDone = () => {
      if (loadedSchedule && loadedDuty && loadedReport) setLoading(false);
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

    const unsubReport = subscribeCollection(
      COL_REPORT,
      (items) => {
        const sorted = [...items].sort((a, b) =>
          String(b.date ?? '').localeCompare(String(a.date ?? ''))
        );
        setReports(sorted);
        loadedReport = true;
        markDone();
      },
      null,
      (err) => {
        console.error('useKebaktianStore report error:', err);
        // report errors non-fatal — jangan timpa error utama
        loadedReport = true;
        markDone();
      }
    );

    return () => {
      unsubSchedule();
      unsubDuty();
      unsubReport();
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
      month:              date.slice(0, 7),
      // Legacy fields (KebaktianManagementPanel)
      pemimpin:           String(data.pemimpin        ?? '').trim(),
      pemukulGong:        String(data.pemukulGong     ?? '').trim(),
      kerapihanSepatu:    normalizeArray(data.kerapihanSepatu, 2),
      pelayananUmat:      normalizeArray(data.pelayananUmat, 4),
      // New fields (KerohanianPanel) — stored as name arrays
      pemimpinKebaktian:  normalizeArray(data.pemimpinKebaktian, 2),
      pemimpinIds:        normalizeArray(data.pemimpinIds,       2),
      kerapihanIds:       normalizeArray(data.kerapihanIds,      2),
      pelayananIds:       normalizeArray(data.pelayananIds,      4),
    });
  }, []);

  const updateDuty = useCallback(async (id, data) => {
    const date = String(data.date ?? '').trim();
    return updateDocument(COL_DUTY, id, {
      date,
      month:              date.slice(0, 7),
      // Legacy fields
      pemimpin:           String(data.pemimpin        ?? '').trim(),
      pemukulGong:        String(data.pemukulGong     ?? '').trim(),
      kerapihanSepatu:    normalizeArray(data.kerapihanSepatu, 2),
      pelayananUmat:      normalizeArray(data.pelayananUmat, 4),
      // New fields
      pemimpinKebaktian:  normalizeArray(data.pemimpinKebaktian, 2),
      pemimpinIds:        normalizeArray(data.pemimpinIds,       2),
      kerapihanIds:       normalizeArray(data.kerapihanIds,      2),
      pelayananIds:       normalizeArray(data.pelayananIds,      4),
    });
  }, []);

  const removeDuty = useCallback(async (id) => {
    return deleteDocument(COL_DUTY, id);
  }, []);

  // ── CRUD Laporan Selesai Kebaktian ────────────────────────────────────────
  const addReport = useCallback(async (data) => {
    const date = String(data.date ?? '').trim();
    return addDocument(COL_REPORT, {
      date,
      month:          date.slice(0, 7),
      umatCowo:       Number(data.umatCowo)  || 0,
      umatCewe:       Number(data.umatCewe)  || 0,
      totalUmat:      (Number(data.umatCowo) || 0) + (Number(data.umatCewe) || 0),
      danaTerkumpul:  Number(data.danaTerkumpul) || 0,
      danaKeluar:     Number(data.danaKeluar)    || 0,
      danaSaldo:      (Number(data.danaTerkumpul) || 0) - (Number(data.danaKeluar) || 0),
      catatan:        String(data.catatan ?? '').trim(),
      recordedBy:     String(data.recordedBy ?? '').trim(),
    });
  }, []);

  const updateReport = useCallback(async (id, data) => {
    const date = String(data.date ?? '').trim();
    return updateDocument(COL_REPORT, id, {
      date,
      month:          date.slice(0, 7),
      umatCowo:       Number(data.umatCowo)  || 0,
      umatCewe:       Number(data.umatCewe)  || 0,
      totalUmat:      (Number(data.umatCowo) || 0) + (Number(data.umatCewe) || 0),
      danaTerkumpul:  Number(data.danaTerkumpul) || 0,
      danaKeluar:     Number(data.danaKeluar)    || 0,
      danaSaldo:      (Number(data.danaTerkumpul) || 0) - (Number(data.danaKeluar) || 0),
      catatan:        String(data.catatan ?? '').trim(),
      recordedBy:     String(data.recordedBy ?? '').trim(),
    });
  }, []);

  const removeReport = useCallback(async (id) => {
    return deleteDocument(COL_REPORT, id);
  }, []);

  return {
    schedules,
    duties,
    reports,
    loading,
    error,
    addSchedule,
    updateSchedule,
    removeSchedule,
    addDuty,
    updateDuty,
    removeDuty,
    addReport,
    updateReport,
    removeReport,
  };
}
