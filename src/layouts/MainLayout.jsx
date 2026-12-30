import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Navbar }      from '@/components/Navbar';
import { Footer }      from '@/components/Footer';
import { HeroProvider } from '@/contexts/HeroContext';

export function MainLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    // HeroProvider membungkus seluruh layout agar Navbar dan HeroCarousel
    // bisa berkomunikasi tentang brightness gambar yang sedang aktif.
    <HeroProvider>
      <div className="flex flex-col min-h-screen bg-[var(--color-background)]">
        <Navbar />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <Outlet />
        </main>
        <Footer />
      </div>
    </HeroProvider>
  );
}
