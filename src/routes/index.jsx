import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout }  from '@/layouts/MainLayout';
import { PageLoader }  from '@/components/PageLoader';
import AdminRoute      from '@/pages/admin/AdminRoute';
import PengurusRoute   from '@/pages/pengurus/PengurusRoute';
import MemberRoute     from '@/pages/member/MemberRoute';

// ─── Public pages ─────────────────────────────────────────────────────────────
const HomePage       = lazy(() => import('@/pages/HomePage'));
const AboutPage      = lazy(() => import('@/pages/AboutPage'));
const NewsPage       = lazy(() => import('@/pages/NewsPage'));
const NewsDetailPage = lazy(() => import('@/pages/NewsDetailPage'));
const EventsPage     = lazy(() => import('@/pages/EventsPage'));
const GalleryPage    = lazy(() => import('@/pages/GalleryPage'));
const ContactPage    = lazy(() => import('@/pages/ContactPage'));
const NotFoundPage   = lazy(() => import('@/pages/NotFoundPage'));

// ─── Super Admin pages ────────────────────────────────────────────────────────
const AdminLoginPage     = lazy(() => import('@/pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));

// ─── Pengurus + Kerohanian pages (sama-sama pakai /pengurus/*) ────────────────
const PengurusLoginPage     = lazy(() => import('@/pages/pengurus/PengurusLoginPage'));
const PengurusDashboardPage = lazy(() => import('@/pages/pengurus/PengurusDashboardPage'));

// ─── Member (Anggota PMV) pages ───────────────────────────────────────────────
const MemberLoginPage     = lazy(() => import('@/pages/MemberLoginPage'));
const MemberDashboardPage = lazy(() => import('@/pages/member/MemberDashboardPage'));

function withSuspense(Component) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  );
}

// ─── Router ───────────────────────────────────────────────────────────────────
export const router = createBrowserRouter([
  // ── Public website ──────────────────────────────────────────────────────────
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true,         element: withSuspense(HomePage)       },
      { path: 'about',       element: withSuspense(AboutPage)      },
      { path: 'news',        element: withSuspense(NewsPage)       },
      { path: 'news/:slug',  element: withSuspense(NewsDetailPage) },
      { path: 'events',      element: withSuspense(EventsPage)     },
      { path: 'gallery',     element: withSuspense(GalleryPage)    },
      { path: 'contact',     element: withSuspense(ContactPage)    },
      { path: '*',           element: withSuspense(NotFoundPage)   },
    ],
  },

  // ── Super Admin ─────────────────────────────────────────────────────────────
  { path: '/admin',       element: <Navigate to="/admin/login" replace /> },
  { path: '/admin/login', element: withSuspense(AdminLoginPage) },
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      { path: 'dashboard', element: withSuspense(AdminDashboardPage) },
    ],
  },

  // ── Pengurus + Kerohanian (login & dashboard bersama di /pengurus/*) ─────────
  { path: '/pengurus',       element: <Navigate to="/pengurus/login" replace /> },
  { path: '/pengurus/login', element: withSuspense(PengurusLoginPage) },
  {
    path: '/pengurus',
    element: <PengurusRoute />,
    children: [
      { path: 'dashboard', element: withSuspense(PengurusDashboardPage) },
    ],
  },

  // ── Anggota PMV portal & dashboard ──────────────────────────────────────────
  { path: '/login', element: withSuspense(MemberLoginPage) },
  {
    path: '/dashboard',
    element: <MemberRoute />,
    children: [
      { index: true, element: withSuspense(MemberDashboardPage) },
    ],
  },
]);
