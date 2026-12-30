/**
 * HeroContext
 * -----------
 * Menyimpan informasi slide hero yang sedang aktif agar
 * Navbar bisa membaca brightness gambar dan menyesuaikan warna teks.
 *
 * Provider dipasang di MainLayout.jsx sehingga mencakup
 * HeroCarousel (di HomePage) dan Navbar sekaligus.
 */

import { createContext, useContext, useState, useCallback } from 'react';

const HeroContext = createContext({ heroBrightness: 'dark', setHeroBg: () => {} });

export function HeroProvider({ children }) {
  // 'dark' → teks navbar putih  |  'light' → teks navbar hitam
  const [heroBrightness, setHeroBrightness] = useState('dark');

  /**
   * Dipanggil oleh HeroCarousel setiap kali slide berganti.
   * @param {string|null} src  — URL gambar yang sedang aktif (atau null jika placeholder)
   */
  const setHeroBg = useCallback((src) => {
    if (!src) {
      // Placeholder gradient selalu gelap
      setHeroBrightness('dark');
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;

    img.onload = () => {
      try {
        // Sample area atas gambar (sekitar 15% bagian atas tepat di belakang navbar)
        const SAMPLE_W = 120;
        const SAMPLE_H = 30;
        const srcW = img.naturalWidth || img.width || SAMPLE_W;
        const srcH = Math.max(1, Math.round((img.naturalHeight || img.height || 200) * 0.15));

        const canvas = document.createElement('canvas');
        canvas.width  = SAMPLE_W;
        canvas.height = SAMPLE_H;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, srcW, srcH, 0, 0, SAMPLE_W, SAMPLE_H);

        // Hitung kecerahan efektif setelah overlay gelap di RealBg agar warna
        // teks navbar sesuai kondisi visual aktual di belakang navbar.
        const sideOverlay = ctx.createLinearGradient(0, 0, SAMPLE_W, 0);
        sideOverlay.addColorStop(0,   'rgba(0, 0, 0, 0.65)');
        sideOverlay.addColorStop(0.6, 'rgba(0, 0, 0, 0.35)');
        sideOverlay.addColorStop(1,   'rgba(0, 0, 0, 0.20)');
        ctx.fillStyle = sideOverlay;
        ctx.fillRect(0, 0, SAMPLE_W, SAMPLE_H);

        const topOverlay = ctx.createLinearGradient(0, 0, 0, SAMPLE_H);
        topOverlay.addColorStop(0, 'rgba(0, 0, 0, 0.50)');
        topOverlay.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
        ctx.fillStyle = topOverlay;
        ctx.fillRect(0, 0, SAMPLE_W, SAMPLE_H);

        const { data } = ctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H);

        let totalLuma = 0;
        const pixelCount = SAMPLE_W * SAMPLE_H;

        // Hitung luminance rata-rata dari semua piksel sample
        // Rumus luminance perceptual: 0.299R + 0.587G + 0.114B
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          totalLuma += 0.299 * r + 0.587 * g + 0.114 * b;
        }

        const avgLuma = totalLuma / pixelCount; // 0–255

        // Threshold 128: di atas itu gambar "terang", di bawah "gelap"
        setHeroBrightness(avgLuma > 128 ? 'light' : 'dark');
      } catch {
        // Kalau gagal (misal CORS), pakai default gelap
        setHeroBrightness('dark');
      }
    };

    img.onerror = () => setHeroBrightness('dark');
  }, []);

  return (
    <HeroContext.Provider value={{ heroBrightness, setHeroBg }}>
      {children}
    </HeroContext.Provider>
  );
}

export function useHeroContext() {
  return useContext(HeroContext);
}
