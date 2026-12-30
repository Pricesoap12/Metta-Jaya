/**
 * roleManager.js
 *
 * Helper untuk manajemen role user di PMVMJ.
 *
 * ARSITEKTUR ROLE:
 *   Custom claims (JWT token) = sumber kebenaran untuk Security Rules Firestore.
 *   Field `role` di collection `members` = data tampilan di dashboard.
 *
 *   Ketika admin/ketua mengubah role seseorang lewat dashboard:
 *     1. Field `role` di Firestore langsung terupdate (tampilan dashboard real-time)
 *     2. Custom claims di JWT diupdate via `set-claims.mjs` saat ada pergantian resmi
 *        (token lama expire otomatis dalam ~1 jam, token baru pakai claims terbaru)
 *
 * HIERARKI ROLE:
 *   superadmin (1)  → bisa ubah role siapa pun kecuali sesama superadmin
 *   ketua_umum (2)  → bisa ubah sekretaris dan anggota_pmv
 *   sekretaris (3)  → tidak bisa ubah role siapapun
 *   anggota_pmv (4) → tidak bisa ubah role siapapun
 */

// Hierarki role — angka lebih kecil = lebih tinggi
export const ROLE_RANK = {
  superadmin:  1,
  ketua_umum:  2,
  sekretaris:  3,
  kerohanian:  3, // setara sekretaris
  anggota_pmv: 4,
};

// Label tampilan untuk UI
export const ROLE_LABELS = {
  superadmin:  'Super Admin',
  ketua_umum:  'Ketua Umum',
  sekretaris:  'Sekretaris',
  kerohanian:  'Kerohanian',
  anggota_pmv: 'Anggota PMV',
};

/**
 * Mengembalikan daftar role yang boleh di-assign oleh callerRole.
 *
 * @param {string} callerRole - role user yang sedang login
 * @returns {string[]} daftar role yang boleh dipilih
 */
export function getAssignableRoles(callerRole) {
  const callerRank = ROLE_RANK[callerRole];
  if (!callerRank) return [];

  return Object.entries(ROLE_RANK)
    .filter(([role, rank]) => {
      if (role === 'superadmin') return false; // superadmin tidak bisa diassign via dashboard
      return rank > callerRank; // hanya role yang lebih rendah
    })
    .map(([role]) => role);
}

/**
 * Mengecek apakah callerRole boleh mengubah role targetRole.
 *
 * @param {string} callerRole  - role user yang sedang login
 * @param {string} targetRole  - role user yang akan diubah
 * @returns {boolean}
 */
export function canChangeRole(callerRole, targetRole) {
  if (!callerRole || !targetRole) return false;
  if (targetRole === 'superadmin') return false;
  const callerRank = ROLE_RANK[callerRole] ?? 999;
  const targetRank = ROLE_RANK[targetRole] ?? 999;
  return targetRank > callerRank;
}

/**
 * Mengecek apakah newRole boleh di-assign oleh callerRole.
 *
 * @param {string} callerRole - role user yang sedang login
 * @param {string} newRole    - role baru yang ingin di-assign
 * @returns {boolean}
 */
export function canAssignRole(callerRole, newRole) {
  if (!callerRole || !newRole) return false;
  if (newRole === 'superadmin') return false;
  const callerRank = ROLE_RANK[callerRole] ?? 999;
  const newRoleRank = ROLE_RANK[newRole] ?? 999;
  return newRoleRank > callerRank;
}
