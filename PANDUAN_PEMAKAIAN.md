# Panduan Pemakaian Website PMVMJ

> Panduan lengkap untuk semua role: Super Admin, Ketua Umum, Sekretaris, dan Anggota PMV.

---

## Daftar Isi

1. [Struktur Role & Hak Akses](#1-struktur-role--hak-akses)
2. [Login & Logout](#2-login--logout)
3. [Super Admin — Admin Panel](#3-super-admin--admin-panel)
4. [Mengganti Role Seseorang](#4-mengganti-role-seseorang)
5. [Ketua Umum & Sekretaris — Dashboard Pengurus](#5-ketua-umum--sekretaris--dashboard-pengurus)
6. [Anggota PMV — Portal Anggota](#6-anggota-pmv--portal-anggota)
7. [Pengunjung Publik](#7-pengunjung-publik)

---

## 1. Struktur Role & Hak Akses

```
superadmin
  └── Akses penuh ke seluruh sistem
  └── Satu-satunya yang bisa mengganti role

ketua_umum
  └── Semua fitur konten (berita, event, galeri, dll.)
  └── Kelola anggota
  └── Approve/tolak permohonan dari Sekretaris

sekretaris
  └── Semua fitur konten (berita, event, galeri, dll.)
  └── Kelola anggota
  └── Submit permohonan ke Ketua Umum

anggota_pmv
  └── Login ke Portal Anggota
  └── Lihat profil sendiri
  └── Isi kehadiran aktivitas internal
```

---

## 2. Login & Logout

### Portal Mana yang Dipakai?

| Role | URL Login |
|------|-----------|
| Super Admin | `/admin` |
| Ketua Umum / Sekretaris | `/pengurus/login` |
| Anggota PMV | `/login` |

### Cara Login
1. Buka URL login sesuai role kamu
2. Isi **Email** dan **Password**
3. Klik **Masuk**

### Cara Logout
- **Admin / Pengurus**: Klik ikon **LogOut** (panah keluar) di pojok kiri bawah sidebar
- **Anggota**: Klik tombol **Keluar** di bagian bawah portal

---

## 3. Super Admin — Admin Panel

Akses via URL `/admin`

### Fitur yang Tersedia

| Panel | Fungsi |
|-------|--------|
| **Overview** | Statistik ringkas semua konten dan anggota |
| **Hero Slides** | Kelola foto dan teks carousel halaman utama |
| **Berita** | Tambah, edit, hapus artikel berita |
| **Events** | Kelola acara dan event organisasi |
| **Galeri** | Upload dan kelola foto galeri |
| **Aktivitas** | Kelola kartu aktivitas di halaman utama |
| **Timeline** | Kelola sejarah organisasi |
| **Pengguna** | Kelola semua akun anggota |
| **Pesan Masuk** | Baca dan kelola pesan dari form kontak |

### Cara Tambah Konten (Berita / Event / dll.)
1. Pilih panel yang sesuai di sidebar
2. Klik tombol **+ Tambah** di pojok kanan atas
3. Isi semua field yang tersedia
4. Klik **Simpan**

### Cara Edit Konten
1. Cari item yang ingin diedit di tabel
2. Klik ikon **pensil** di kolom aksi
3. Ubah field yang perlu diubah
4. Klik **Simpan**

### Cara Hapus Konten
1. Klik ikon **tempat sampah** di kolom aksi
2. Konfirmasi hapus pada dialog yang muncul

---

## 4. Mengganti Role Seseorang

> Hanya **Super Admin** yang bisa mengganti role melalui dua cara.

### ⚠️ Penting Dipahami Dulu

Role di website PMVMJ terdiri dari dua bagian:
- **Field `role` di database** → langsung terupdate, tampil di dashboard
- **Custom claims di JWT token** → menentukan akses ke fitur, perlu diupdate via script

Artinya: setelah ganti role lewat dashboard, orang tersebut perlu **logout dan login ulang** agar akses barunya aktif. Kalau perlu akses naik (misalnya dari anggota ke sekretaris), jalankan juga script `set-claims.mjs`.

---

### Cara A — Ganti Role via Dashboard (untuk role anggota_pmv)

Ini untuk mengubah field role yang tampil di profil anggota.

1. Login ke Admin Panel (`/admin`)
2. Klik **"Pengguna"** di sidebar kiri
3. Cari nama anggota yang ingin diganti rolenya
4. Klik ikon **pensil** (edit) di baris anggota tersebut
5. Di field **Role**, pilih role baru dari dropdown
6. Klik **Simpan**
7. Minta anggota tersebut **logout dan login ulang**

---

### Cara B — Ganti Role ke Pengurus (ketua_umum / sekretaris)

Kalau mengganti ke role pengurus atau lebih tinggi, **wajib** update custom claims juga.

#### Langkah 1 — Siapkan service account key

1. Buka [console.firebase.google.com](https://console.firebase.google.com) → project `pmvmj-server01`
2. Klik **⚙️ Settings** → **Service accounts**
3. Klik **"Generate new private key"** → **"Generate key"**
4. Pindahkan file JSON yang terdownload ke folder root project
5. Tambahkan nama filenya ke `.gitignore`

#### Langkah 2 — Cari UID akun target

1. Di Firebase Console → **Authentication** → tab **Users**
2. Cari email akun yang ingin diganti rolenya
3. Salin **User UID**-nya (kolom paling kiri)

#### Langkah 3 — Buat dan jalankan script

Buat file `set-claims.mjs` di root project:

```js
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth }             from 'firebase-admin/auth';
import { readFileSync }        from 'fs';

const serviceAccount = JSON.parse(
  readFileSync('./NAMA_FILE_ADMINSDK.json', 'utf8')
);

initializeApp({ credential: cert(serviceAccount) });

const auth = getAuth();

const users = [
  { uid: 'UID_AKUN_A', role: 'ketua_umum' },
  { uid: 'UID_AKUN_B', role: 'sekretaris' },
];

for (const { uid, role } of users) {
  await auth.setCustomUserClaims(uid, { role });
  console.log(`✅  role "${role}"  →  UID: ${uid}`);
}

console.log('\n🎉 Selesai!');
process.exit(0);
```

Jalankan di terminal:

```bash
node set-claims.mjs
```

#### Langkah 4 — Bersih-bersih

```bash
Remove-Item set-claims.mjs
Remove-Item NAMA_FILE_ADMINSDK.json
```

#### Langkah 5 — Minta user login ulang

Minta akun yang bersangkutan **logout lalu login ulang**. Token lama expire dalam ~1 jam, token baru langsung pakai role yang sudah diubah.

---

### Ringkasan Kapan Pakai Cara A vs B

| Situasi | Cara |
|---------|------|
| Anggota berganti antar role anggota | A saja |
| Anggota naik jadi Sekretaris | A + B |
| Sekretaris naik jadi Ketua Umum | A + B |
| Ketua pensiun, diganti orang baru | A + B untuk keduanya |
| Anggota dinonaktifkan | A saja (ganti status ke `inactive`) |

---

## 5. Ketua Umum & Sekretaris — Dashboard Pengurus

Akses via URL `/pengurus/login`

### Fitur Bersama (Ketua & Sekretaris)

| Panel | Fungsi |
|-------|--------|
| **Berita** | Tambah, edit, hapus berita |
| **Events** | Kelola event dan acara |
| **Galeri** | Upload dan kelola foto |
| **Aktivitas Umum** | Kelola kartu aktivitas homepage |
| **Timeline** | Kelola sejarah organisasi |
| **Aktivitas Internal** | Buat dan kelola kegiatan internal anggota |
| **Kelola Anggota** | Tambah, edit, nonaktifkan anggota |
| **Pesan Masuk** | Baca pesan dari form kontak |

### Fitur Khusus Ketua Umum

| Panel | Fungsi |
|-------|--------|
| **Permohonan** | Approve atau tolak permohonan dari Sekretaris |

### Cara Membuat Aktivitas Internal
1. Klik **"Aktivitas Internal"** di sidebar
2. Klik **"+ Buat Aktivitas"**
3. Isi judul, tanggal, lokasi, dan kuota peserta
4. Set status **"Terbuka"** agar anggota bisa mengisi kehadiran
5. Klik **Simpan**

### Cara Menutup Aktivitas
1. Klik ikon edit pada aktivitas yang ingin ditutup
2. Ganti status dari **"Terbuka"** ke **"Ditutup"**
3. Klik **Simpan**

---

## 6. Anggota PMV — Portal Anggota

Akses via URL `/login`

### Cara Isi Kehadiran Aktivitas
1. Login ke Portal Anggota
2. Klik tab **"Aktivitas"**
3. Pilih aktivitas yang ingin dihadiri
4. Klik **"Isi Kehadiran"**
5. Tambahkan keterangan (opsional)
6. Klik **"Konfirmasi Hadir"**

> Kehadiran hanya bisa diisi **satu kali** per aktivitas.

### Tidak Bisa Login?
- Pastikan email dan password benar
- Kalau lupa password, hubungi Super Admin atau Ketua Umum
- Kalau muncul "Akun tidak aktif", hubungi admin

---

## 7. Pengunjung Publik

| Halaman | Konten |
|---------|--------|
| **Beranda** | Hero carousel, aktivitas, berita, event, galeri |
| **Tentang** | Sejarah, visi misi, nilai-nilai, timeline |
| **Berita** | Artikel berita dengan filter kategori |
| **Events** | Acara mendatang dan yang sudah lewat |
| **Galeri** | Foto kegiatan dengan filter kategori |
| **Kontak** | Form pesan ke admin |
