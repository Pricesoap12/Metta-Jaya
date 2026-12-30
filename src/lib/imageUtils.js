/**
 * compressImageToDataUrl
 *
 * Mengompres gambar profil di browser menggunakan <canvas> agar ukurannya kecil
 * (~10-40 KB) dan aman disimpan langsung di Firestore tanpa Firebase Storage.
 */
export function compressImageToDataUrl(file, maxSize = 256, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, WebP, atau GIF).'));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Ukuran file maksimal 5 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Gambar tidak valid atau rusak.'));
      img.onload = () => {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        // Crop tengah agar rasio 1:1 (kotak) rapi sebagai avatar
        const side = Math.min(w, h);
        const sx = Math.floor((w - side) / 2);
        const sy = Math.floor((h - side) / 2);
        const target = Math.min(maxSize, side);

        const canvas = document.createElement('canvas');
        canvas.width = target;
        canvas.height = target;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pemrosesan gambar.'));
          return;
        }

        ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
