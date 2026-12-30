/**
 * create-kerohanian.mjs
 *
 * Script untuk membuat akun role "kerohanian" di Firebase.
 * Melakukan tiga hal sekaligus:
 *   1. Membuat akun di Firebase Authentication
 *   2. Menyetel custom claim  { role: "kerohanian" }  pada JWT token-nya
 *   3. Membuat dokumen profil di Firestore collection "members"
 *
 * ─── CARA PAKAI ───────────────────────────────────────────────────────────────
 *
 *  Jalankan dari root folder proyek (bukan dari dalam scripts/):
 *
 *    node scripts/create-kerohanian.mjs \
 *      --service-account=./firebase-adminsdk.json \
 *      --email=kerohanian@pmvmj.com \
 *      --password=GantiPasswordIni123 \
 *      --name="Nama Lengkap"
 *
 *  Parameter:
 *    --service-account  Path ke file JSON Service Account Firebase Admin SDK
 *    --email            Email akun baru (wajib)
 *    --password         Password minimal 6 karakter (wajib)
 *    --name             Nama tampilan (opsional, default: "Kerohanian")
 *
 *  Mendapatkan file Service Account JSON:
 *    1. Buka https://console.firebase.google.com
 *    2. Pilih project PMVMJ → ⚙️ Project Settings → Service Accounts
 *    3. Klik "Generate new private key" → simpan file JSON
 *    4. JANGAN commit file JSON ini ke Git!
 *       (sudah ada di .gitignore sebagai *adminsdk*.json)
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth }             from 'firebase-admin/auth';
import { getFirestore }        from 'firebase-admin/firestore';
import { readFileSync }        from 'node:fs';
import { resolve }             from 'node:path';

// ── Parse argumen CLI ─────────────────────────────────────────────────────────
const args = process.argv.slice(2);

function getArg(prefix) {
  const found = args.find((a) => a.startsWith(`${prefix}=`));
  return found ? found.slice(prefix.length + 1) : null;
}

const serviceAccountPath = getArg('--service-account') ?? process.env.GOOGLE_APPLICATION_CREDENTIALS;
const email              = getArg('--email');
const password           = getArg('--password');
const displayName        = getArg('--name') ?? 'Kerohanian';

// ── Validasi ──────────────────────────────────────────────────────────────────
if (!serviceAccountPath) {
  console.error('\n❌  Harus menyertakan --service-account=./path-ke-adminsdk.json');
  console.error('   Contoh: node scripts/create-kerohanian.mjs --service-account=./firebase-adminsdk.json --email=kerohanian@pmvmj.com --password=Pass123 --name="Ani Kerohanian"\n');
  process.exit(1);
}

if (!email || !email.includes('@')) {
  console.error('\n❌  Email tidak valid. Tambahkan --email=email@kamu.com\n');
  process.exit(1);
}

if (!password || password.length < 6) {
  console.error('\n❌  Password kurang dari 6 karakter. Tambahkan --password=MinEnam123\n');
  process.exit(1);
}

// ── Init Firebase Admin ───────────────────────────────────────────────────────
let serviceAccount;
try {
  serviceAccount = JSON.parse(readFileSync(resolve(serviceAccountPath), 'utf8'));
} catch {
  console.error(`\n❌  Gagal membaca file service account: ${serviceAccountPath}\n`);
  process.exit(1);
}

initializeApp({ credential: cert(serviceAccount) });

const fbAuth = getAuth();
const db     = getFirestore();

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Membuat akun Kerohanian — PMVMJ');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // ── Langkah 1: Cek apakah email sudah ada ──────────────────────────────────
  console.log(`📧  Email   : ${email}`);
  console.log(`👤  Nama    : ${displayName}`);
  console.log(`🔒  Role    : kerohanian\n`);

  let uid;

  try {
    const existing = await fbAuth.getUserByEmail(email);
    uid = existing.uid;
    console.log(`⚠️   Akun dengan email ini sudah ada (uid: ${uid}).`);
    console.log('    Hanya akan memperbarui custom claim dan profil Firestore.\n');
  } catch (err) {
    if (err.code !== 'auth/user-not-found') throw err;

    // ── Langkah 2: Buat akun baru di Firebase Auth ─────────────────────────
    console.log('1️⃣   Membuat akun di Firebase Authentication...');
    const newUser = await fbAuth.createUser({
      email:        email.trim().toLowerCase(),
      password,
      displayName:  displayName.trim(),
      emailVerified: false,
      disabled:     false,
    });
    uid = newUser.uid;
    console.log(`    ✅  Akun dibuat. UID: ${uid}\n`);
  }

  // ── Langkah 3: Set custom claim role=kerohanian ────────────────────────────
  console.log('2️⃣   Menyetel custom claim { role: "kerohanian" }...');
  await fbAuth.setCustomUserClaims(uid, { role: 'kerohanian' });
  console.log('    ✅  Custom claim berhasil disetel.\n');

  // ── Langkah 4: Buat/update dokumen Firestore members/{uid} ────────────────
  console.log('3️⃣   Menyimpan profil ke Firestore collection "members"...');
  const memberRef  = db.collection('members').doc(uid);
  const memberSnap = await memberRef.get();

  const profileData = {
    name:     displayName.trim(),
    email:    email.trim().toLowerCase(),
    role:     'kerohanian',
    status:   'active',
    joinedAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString(),
  };

  if (memberSnap.exists) {
    // Hanya update role & status, jangan timpa data lain
    await memberRef.update({ role: 'kerohanian', status: 'active', updatedAt: new Date().toISOString() });
    console.log('    ✅  Dokumen sudah ada — role diperbarui ke "kerohanian".\n');
  } else {
    await memberRef.set(profileData);
    console.log('    ✅  Dokumen baru dibuat di Firestore.\n');
  }

  // ── Ringkasan ──────────────────────────────────────────────────────────────
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  ✅  SELESAI! Akun Kerohanian siap digunakan.');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('  Detail akun:');
  console.log(`    UID      : ${uid}`);
  console.log(`    Email    : ${email.trim().toLowerCase()}`);
  console.log(`    Password : ${password}  ← CATAT DAN SIMPAN BAIK-BAIK`);
  console.log(`    Role     : kerohanian`);
  console.log(`    Login di : https://[domain-kamu]/kerohanian/login`);
  console.log('\n  Catatan:');
  console.log('    • Jika akun baru saja dibuat, tunggu ~1 menit sebelum login');
  console.log('      agar custom claim tersebar ke seluruh edge Firebase.');
  console.log('    • Kalau login gagal, coba logout dulu dari semua sesi aktif.\n');
}

main().catch((err) => {
  console.error('\n❌  Error tidak terduga:', err.message ?? err);
  process.exit(1);
});
