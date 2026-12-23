/**
 * sync-deleted-auth-users.mjs
 *
 * Membersihkan dokumen orphan di Firestore collection `members` yang akun
 * Firebase Authentication-nya sudah dihapus.
 *
 * Bisa dipakai di Firebase Spark (gratis) tanpa Cloud Functions.
 *
 * Cara pakai (PowerShell):
 *   1. Dry run (cek dulu tanpa menghapus):
 *      node scripts/sync-deleted-auth-users.mjs --service-account=./path-ke-adminsdk.json
 *
 *   2. Eksekusi hapus dokumen orphan:
 *      node scripts/sync-deleted-auth-users.mjs --service-account=./path-ke-adminsdk.json --apply
 *
 * Atau gunakan environment variable GOOGLE_APPLICATION_CREDENTIALS.
 * JANGAN commit file JSON service account ke Git!
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const saArg = args.find((a) => a.startsWith('--service-account='));
const serviceAccountPath = saArg
  ? saArg.split('=').slice(1).join('=')
  : process.env.GOOGLE_APPLICATION_CREDENTIALS;

if (!serviceAccountPath) {
  console.error('Error: Tentukan path service account JSON.');
  console.error('Contoh: node scripts/sync-deleted-auth-users.mjs --service-account=./firebase-adminsdk.json [--apply]');
  process.exit(1);
}

const serviceAccount = JSON.parse(
  readFileSync(resolve(serviceAccountPath), 'utf8')
);

initializeApp({ credential: cert(serviceAccount) });

const auth = getAuth();
const db = getFirestore();

async function getAllAuthUids() {
  const uids = new Set();
  let pageToken;
  do {
    const res = await auth.listUsers(1000, pageToken);
    for (const user of res.users) {
      uids.add(user.uid);
    }
    pageToken = res.pageToken;
  } while (pageToken);
  return uids;
}

async function main() {
  console.log(`Mode: ${apply ? 'APPLY (akan menghapus dokumen orphan)' : 'DRY RUN (hanya pratinjau)'}`);
  console.log('Mengambil daftar user dari Firebase Auth...');
  const authUids = await getAllAuthUids();
  console.log(`Total user di Firebase Auth: ${authUids.size}`);

  console.log('Mengambil dokumen dari Firestore collection "members"...');
  const membersSnap = await db.collection('members').get();
  console.log(`Total dokumen di Firestore members: ${membersSnap.size}`);

  const orphans = membersSnap.docs.filter((docSnap) => !authUids.has(docSnap.id));

  if (orphans.length === 0) {
    console.log('Semua dokumen members sudah sinkron dengan Firebase Auth. Tidak ada yang perlu dihapus.');
    process.exit(0);
  }

  console.log(`\nDitemukan ${orphans.length} dokumen orphan (sudah tidak ada di Firebase Auth):`);
  for (const docSnap of orphans) {
    const data = docSnap.data();
    console.log(`  - ${docSnap.id} | ${data.name || '(tanpa nama)'} | ${data.email || '(tanpa email)'}`);
  }

  if (!apply) {
    console.log('\nDry run selesai. Tambahkan flag --apply untuk menghapus dokumen di atas dari Firestore.');
    process.exit(0);
  }

  let deleted = 0;
  for (let i = 0; i < orphans.length; i += 400) {
    const batch = db.batch();
    const chunk = orphans.slice(i, i + 400);
    for (const docSnap of chunk) {
      batch.delete(docSnap.ref);
    }
    await batch.commit();
    deleted += chunk.length;
  }

  console.log(`\nSelesai! ${deleted} dokumen orphan berhasil dihapus dari Firestore.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Gagal menjalankan sinkronisasi:', err);
  process.exit(1);
});
