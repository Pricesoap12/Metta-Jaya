/**
 * firestore.js — Helper CRUD generik untuk Firestore
 *
 * Semua fungsi di sini mengembalikan { success: true, data? }
 * atau { success: false, message } agar kompatibel dengan
 * pola yang sudah ada di seluruh codebase (SiteContentContext, dll.)
 */

import {
  collection, doc,
  getDocs, getDoc,
  addDoc, setDoc, updateDoc, deleteDoc,
  query, orderBy, where, serverTimestamp,
  onSnapshot, writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

// ── Read ───────────────────────────────────────────────────────────────────

/** Ambil semua dokumen dari sebuah collection beserta status error */
export async function getCollectionResult(collectionName, orderByField = null) {
  try {
    const ref  = collection(db, collectionName);
    const q    = orderByField ? query(ref, orderBy(orderByField)) : ref;
    const snap = await getDocs(q);
    return {
      success: true,
      data: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
    };
  } catch (err) {
    console.error(`getCollectionResult(${collectionName}):`, err);
    return {
      success: false,
      code: err?.code || 'unknown',
      message: err?.message || 'Gagal mengambil data.',
      data: [],
    };
  }
}

/** Ambil semua dokumen dari sebuah collection */
export async function getCollection(collectionName, orderByField = null) {
  const res = await getCollectionResult(collectionName, orderByField);
  return res.data;
}

/** Ambil satu dokumen berdasarkan ID */
export async function getDocument(collectionName, docId) {
  try {
    const snap = await getDoc(doc(db, collectionName, docId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  } catch (err) {
    console.error(`getDocument(${collectionName}/${docId}):`, err);
    return null;
  }
}

// ── Write ──────────────────────────────────────────────────────────────────

/** Tambah dokumen baru (ID di-generate Firestore) */
export async function addDocument(collectionName, data) {
  try {
    const ref = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { success: true, id: ref.id };
  } catch (err) {
    console.error(`addDocument(${collectionName}):`, err);
    return { success: false, message: err.message };
  }
}

/** Set dokumen dengan ID tertentu (buat baru atau timpa) */
export async function setDocument(collectionName, docId, data) {
  try {
    await setDoc(doc(db, collectionName, docId), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error(`setDocument(${collectionName}/${docId}):`, err);
    return { success: false, message: err.message };
  }
}

/** Update sebagian field dokumen (tidak menimpa field lain) */
export async function updateDocument(collectionName, docId, patch) {
  try {
    await updateDoc(doc(db, collectionName, docId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    console.error(`updateDocument(${collectionName}/${docId}):`, err);
    return { success: false, message: err.message };
  }
}

/** Hapus dokumen */
export async function deleteDocument(collectionName, docId) {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    return { success: true };
  } catch (err) {
    console.error(`deleteDocument(${collectionName}/${docId}):`, err);
    return { success: false, message: err.message };
  }
}

// ── Realtime ───────────────────────────────────────────────────────────────

/**
 * Subscribe ke perubahan collection secara realtime.
 * Mengembalikan fungsi unsubscribe — panggil di cleanup useEffect.
 *
 * @param {string}        collectionName
 * @param {Function}      callback - dipanggil dengan array dokumen tiap ada perubahan
 * @param {string|null}   orderByField
 * @param {Function|null} onError - dipanggil jika listener gagal (mis. permission-denied)
 */
export function subscribeCollection(collectionName, callback, orderByField = null, onError = null) {
  const ref = collection(db, collectionName);
  const q   = orderByField ? query(ref, orderBy(orderByField)) : ref;
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }, (err) => {
    console.error(`subscribeCollection(${collectionName}):`, err);
    if (onError) onError(err);
  });
}

/**
 * Subscribe ke satu dokumen secara realtime.
 */
export function subscribeDocument(collectionName, docId, callback) {
  return onSnapshot(doc(db, collectionName, docId), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() });
    else callback(null);
  });
}

// ── Batch ──────────────────────────────────────────────────────────────────

/**
 * Seed data awal ke Firestore jika collection masih kosong.
 * Dipakai satu kali saat pertama kali app terhubung ke database baru.
 *
 * @param {string} collectionName
 * @param {Array}  items - array objek data
 * @param {string} idField - field yang dipakai sebagai document ID (opsional)
 */
export async function seedCollection(collectionName, items, idField = null) {
  try {
    const existing = await getDocs(collection(db, collectionName));
    if (!existing.empty) return { success: true, skipped: true };

    const batch = writeBatch(db);
    for (const item of items) {
      const docId = idField ? String(item[idField]) : doc(collection(db, collectionName)).id;
      const ref   = doc(db, collectionName, docId);
      batch.set(ref, { ...item, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
    await batch.commit();
    return { success: true, seeded: items.length };
  } catch (err) {
    console.error(`seedCollection(${collectionName}):`, err);
    return { success: false, message: err.message };
  }
}
