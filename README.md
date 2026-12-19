# PMVMJ Website

Official website of **Persaudaraan Muda Mudi Vihara Metta Jaya (PMVMJ)** — a Buddhist youth organization from Vihara Metta Jaya.

Live at: [www.pmvmettajaya.my.id](https://www.pmvmettajaya.my.id)

---

## Project Overview

This is a modern, mobile-first web platform built to serve as:

- **Organization profile** — who PMVMJ is, vision, mission, and history
- **News & documentation** — sharing updates and activity reports
- **Event platform** — announcing and documenting upcoming programs
- **Digital archive** — preserving memories through a photo gallery

The design follows a clean, premium, Apple-inspired aesthetic with PMVMJ's gold brand color as the primary accent.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Build Tool | Vite 5 |
| Language | JavaScript ES6+ |
| Styling | Tailwind CSS 3 |
| Routing | React Router 6 |
| Animation | Framer Motion 11 |
| Icons | Lucide React |
| Deployment | GitHub Pages |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-org>/pmvmj-website.git

# Navigate into the project
cd pmvmj-website

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000) with hot module replacement enabled.

### Build

```bash
npm run build
```

Output goes to the `dist/` folder, ready for deployment.

### Preview Build Locally

```bash
npm run preview
```

Serves the production build locally to verify it before deploying.

---

## Folder Structure

```
pmvmj-website/
│
├── public/                   # Static assets served as-is
│   ├── favicon.svg           # Site favicon
│   ├── CNAME                 # Custom domain for GitHub Pages
│   └── 404.html              # SPA deep-link redirect for GitHub Pages
│
├── src/
│   ├── App.jsx               # Root component — provider tree + router
│   ├── main.jsx              # Entry point — ReactDOM.createRoot
│   │
│   ├── assets/               # Images, SVGs, dan media statis
│   │   ├── PMVMJ.gif         # Logo animasi PMVMJ
│   │   ├── hero (1).JPG      # Foto hero slide 1 & 3
│   │   └── hero (2).jpg      # Foto hero slide 2
│   │
│   ├── config/
│   │   └── site.js           # ★ Konfigurasi pusat: org, kontak, sosial, SEO
│   │
│   ├── constants/
│   │   └── navigation.js     # ★ Menu navigasi (dipakai Navbar & Footer)
│   │
│   ├── components/
│   │   ├── Navbar.jsx        # Navbar responsif — konsumsi navigation.js
│   │   ├── Footer.jsx        # Footer situs — konsumsi site.js + navigation.js
│   │   ├── HeroCarousel.jsx  # Hero carousel — konsumsi hero.js
│   │   └── ui/               # Komponen UI primitif
│   │       ├── Badge.jsx
│   │       ├── Button.jsx
│   │       ├── Card.jsx
│   │       ├── Container.jsx
│   │       ├── Divider.jsx
│   │       ├── PageHeader.jsx
│   │       ├── Section.jsx
│   │       └── index.js      # Re-export terpusat
│   │
│   ├── contexts/
│   │   ├── ThemeContext.jsx   # Dark/light mode
│   │   └── LanguageContext.jsx # Bahasa id/en
│   │
│   ├── data/                 # ★ Data konten — edit di sini untuk ubah konten
│   │   ├── hero.js           # Slide hero carousel
│   │   ├── news.js           # Artikel berita
│   │   ├── events.js         # Data kegiatan/events
│   │   ├── gallery.js        # Foto galeri
│   │   ├── activities.js     # Aktivitas unggulan
│   │   └── timeline.js       # Linimasa sejarah organisasi
│   │
│   ├── hooks/
│   │   ├── useLanguage.js    # Re-export from LanguageContext
│   │   ├── useMediaQuery.js  # Responsive breakpoint detection
│   │   ├── useScrollPosition.js # Scroll tracking (used by Navbar)
│   │   ├── useTheme.js       # Re-export from ThemeContext
│   │   └── useTranslation.js # t() function with dot-notation key support
│   │
│   ├── layouts/
│   │   └── MainLayout.jsx    # Navbar + <Outlet> + Footer shell
│   │
│   ├── locales/
│   │   ├── id.json           # Indonesian translations
│   │   └── en.json           # English translations
│   │
│   ├── pages/
│   │   ├── HomePage.jsx      # / — Hero + welcome section
│   │   ├── AboutPage.jsx     # /about — Vision, mission, history
│   │   ├── NewsPage.jsx      # /news — News listing (placeholder)
│   │   ├── EventsPage.jsx    # /events — Events listing (placeholder)
│   │   ├── GalleryPage.jsx   # /gallery — Photo gallery (placeholder)
│   │   ├── ContactPage.jsx   # /contact — Contact info (placeholder)
│   │   └── NotFoundPage.jsx  # * — 404 page
│   │
│   ├── routes/
│   │   └── index.jsx         # createBrowserRouter config with lazy loading
│   │
│   ├── styles/
│   │   └── globals.css       # Tailwind directives + CSS variables + base resets
│   │
│   └── utils/
│       ├── cn.js             # Lightweight class-name combiner
│       ├── formatDate.js     # Intl.DateTimeFormat wrapper
│       └── index.js          # Central utility re-export
│
├── .github/
│   └── workflows/
│       └── deploy.yml        # Auto-deploy to GitHub Pages on push to main
│
├── .gitignore
├── index.html                # Vite entry HTML
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server at port 3000 |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint on all JS/JSX files |

---

## Deployment

The site is configured for GitHub Pages with a custom domain.

### Automatic Deployment (GitHub Actions)

Every push to the `main` branch automatically:
1. Installs dependencies
2. Runs `npm run build`
3. Deploys `dist/` to GitHub Pages

**Setup steps (one-time):**

1. Go to your GitHub repository → **Settings → Pages**
2. Set **Source** to "GitHub Actions"
3. The `CNAME` file in `public/` already contains the custom domain — add it in the Pages settings as well
4. Point your domain DNS to GitHub Pages:
   - Add a `CNAME` record: `www` → `<your-github-username>.github.io`

### Manual Deployment

```bash
npm run build
# Upload the dist/ folder to your static host
```

---

## i18n — Adding Translations

Translation strings live in `src/locales/`:

- `id.json` — Bahasa Indonesia (default)
- `en.json` — English

To add a new string:

1. Add the key in both files (keep them in sync)
2. Use it in a component via the `useTranslation` hook:

```jsx
import { useTranslation } from '@/hooks/useTranslation';

function MyComponent() {
  const { t } = useTranslation();
  return <h1>{t('home.hero.title')}</h1>;
}
```

Variable interpolation is supported:

```json
{ "footer.copyright": "© {{year}} PMVMJ" }
```

```js
t('footer.copyright', { year: '2025' })
```

---

## Dark Mode

Dark mode is controlled via `ThemeContext`. The user's preference is persisted in `localStorage` under the key `pmvmj-theme`.

```jsx
import { useTheme } from '@/hooks/useTheme';

const { isDark, toggleTheme } = useTheme();
```

---

## Content Management

Setelah Phase 3, semua konten website dikelola dari file-file terpusat. **Tidak perlu menyentuh komponen React** untuk mengubah konten.

### Di mana data dikelola?

| Yang ingin diubah | File yang diedit |
|---|---|
| Nama, slogan, deskripsi organisasi | `src/config/site.js` → `ORGANIZATION` |
| Email, alamat, link Google Maps | `src/config/site.js` → `CONTACT` |
| Media sosial (URL, handle, ikon) | `src/config/site.js` → `SOCIAL_LINKS` |
| Pengaturan SEO default | `src/config/site.js` → `DEFAULT_SEO` |
| Slide hero carousel | `src/data/hero.js` → `HERO_SLIDES` |
| Interval autoplay hero | `src/data/hero.js` → `HERO_AUTOPLAY_INTERVAL` |
| Berita | `src/data/news.js` → `NEWS` |
| Kegiatan/events | `src/data/events.js` → `EVENTS` |
| Galeri foto | `src/data/gallery.js` → `GALLERY` |
| Aktivitas organisasi | `src/data/activities.js` → `ACTIVITIES` |
| Linimasa sejarah | `src/data/timeline.js` → `TIMELINE` |
| Menu navigasi | `src/constants/navigation.js` → `NAV_LINKS` |

---

### Contoh: Mengubah informasi organisasi

Edit `src/config/site.js`:

```js
export const ORGANIZATION = {
  fullName: 'Persaudaraan Muda Mudi Vihara Metta Jaya',
  shortName: 'PMVMJ',
  slogan: 'Metta Jaya, Jayakanlah Metta',
  email: 'pmvmettajaya97@gmail.com',
  // ...
};
```

---

### Contoh: Menambah slide hero

Edit `src/data/hero.js`:

```js
// 1. Import foto baru
import heroBaru from '@/assets/foto-baru.jpg';

export const HERO_SLIDES = [
  // ...slide yang sudah ada...
  {
    id: 4,
    badgeKey:        'home.hero.slide4.badge',   // tambah key di locales/id.json & en.json
    titleKey:        'home.hero.slide4.title',
    subtitleKey:     'home.hero.slide4.subtitle',
    descriptionKey:  'home.hero.slide4.description',
    ctaKey:          'home.hero.slide4.cta',
    ctaSecondaryKey: 'home.hero.slide4.ctaSecondary',
    ctaTo:           '/events',
    ctaSecondaryTo:  '/gallery',
    bg:              heroBaru,
    accentFrom:      '#f59e0b',
    accentTo:        '#fbbf24',
  },
];
```

---

### Contoh: Menambah berita

Edit `src/data/news.js`:

```js
export const NEWS = [
  {
    id: 7,
    slug: 'nama-artikel-baru',
    featured: false,
    category: 'kegiatan',          // kegiatan | pengumuman | dokumentasi | inspirasi
    titleId: 'Judul Artikel Bahasa Indonesia',
    titleEn: 'Article Title in English',
    excerptId: 'Ringkasan artikel dalam Bahasa Indonesia.',
    excerptEn: 'Article summary in English.',
    date: '2025-08-01',            // format ISO 8601
    authorId: 'Tim PMVMJ',
    authorEn: 'PMVMJ Team',
    image: null,                   // ganti dengan: import foto from '@/assets/news/nama.jpg'
    imageAltId: 'Deskripsi foto',
    imageAltEn: 'Photo description',
  },
  // ...
];
```

---

### Contoh: Menambah menu navigasi

Edit `src/constants/navigation.js`:

```js
export const NAV_LINKS = [
  // ...menu yang sudah ada...
  { to: '/membership', labelKey: 'nav.membership', end: false },
];
```

Kemudian:
1. Tambah kunci `nav.membership` di `src/locales/id.json` dan `src/locales/en.json`
2. Buat halaman `src/pages/MembershipPage.jsx`
3. Tambah route di `src/routes/index.jsx`

---

## Future Development Notes

### Phase 2 — Homepage Design
- Full hero section with imagery
- Organization highlights
- Featured news/events preview

### Phase 3 — Content Pages
- News listing and article detail pages
- Events listing and detail pages
- Photo gallery with lightbox

### Phase 4 — Contact & Forms
- Contact form with email integration
- Member registration form

### Phase 5 — CMS / Admin
- Content management for news and events
- Image upload support

### Performance Notes
- All pages are lazy-loaded via `React.lazy()` and `Suspense`
- Vendor dependencies (react, react-dom, react-router-dom) are split into a separate chunk
- Framer Motion is in its own chunk to isolate its weight

### For Future Contributors
- Follow the existing file naming conventions (PascalCase for components, camelCase for hooks/utils)
- Keep components small and focused — avoid creating monolithic files
- All user-facing strings must be added to both `id.json` and `en.json`
- Use the `cn()` utility from `@/utils` for conditional class names
- Use semantic HTML elements (`<section>`, `<article>`, `<nav>`, etc.)

---

## License

Internal project of PMVMJ. All rights reserved.
