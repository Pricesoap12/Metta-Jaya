/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This file controls the Hero Carousel on the homepage.
 *
 * Edit this file if you want to:
 * - Add a new hero slide
 * - Change the background photo of a slide
 * - Change the title, subtitle, or description of a slide
 * - Change the button text or button destination
 * - Change the autoplay speed
 * - Reorder slides
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

// ======================================================
// ===== EDIT HERE =====
// Hero Images
//
// Place hero images inside:
//   src/assets/
//
// Recommended format : .jpg or .webp
// Recommended size   : 1920 × 1080 px (landscape)
// Naming convention  : hero-1.jpg, hero-2.jpg, hero-3.jpg
//
// To use an image in a slide:
//   1. Copy the image into src/assets/
//   2. Add an import line below (follow the pattern)
//   3. Set  bg: yourImportedVariable  in the slide object
//   4. To show a gradient background instead, set  bg: null
// ======================================================

import hero1 from '@/assets/hero-1.jpg';
import hero2 from '@/assets/hero-2.jpg';

// ======================================================
// ===== EDIT HERE =====
// Hero Slides
//
// Each object in this array = one slide in the carousel.
// The slides appear in the order they are listed below.
//
// Property guide:
//   id              — Unique number. Keep them in order (1, 2, 3, …)
//   badgeKey        — Translation key for the small badge label
//   titleKey        — Translation key for the main title (line 1)
//   subtitleKey     — Translation key for the gold gradient subtitle (line 2)
//   descriptionKey  — Translation key for the paragraph text
//   ctaKey          — Translation key for the primary button label
//   ctaSecondaryKey — Translation key for the secondary button label
//   ctaTo           — URL path the primary button links to
//   ctaSecondaryTo  — URL path the secondary button links to
//   bg              — Imported image variable, or null for gradient background
//   accentFrom      — Start color of the gold gradient (hex code)
//   accentTo        — End color of the gold gradient (hex code)
//
// Translation keys are defined in:
//   src/locales/id.json  (Indonesian)
//   src/locales/en.json  (English)
//
// HOW TO ADD A NEW SLIDE:
//   1. Import the photo at the top of this file
//   2. Copy one of the objects below
//   3. Give it a new id (increment by 1)
//   4. Update all the keys with a new slide number (e.g. slide4)
//   5. Add the new translation keys to both locales files
//   6. Set bg: yourNewImage
// ======================================================

export const HERO_SLIDES = [
  {
    id: 1,
    badgeKey:        'home.hero.slide1.badge',
    titleKey:        'home.hero.slide1.title',
    subtitleKey:     'home.hero.slide1.subtitle',
    descriptionKey:  'home.hero.slide1.description',
    ctaKey:          'home.hero.slide1.cta',
    ctaSecondaryKey: 'home.hero.slide1.ctaSecondary',
    ctaTo:           '/about',       // Primary button → About page
    ctaSecondaryTo:  '/events',      // Secondary button → Events page
    bg:              hero1,          // Background image (imported above)
    accentFrom:      '#f59e0b',      // Gold gradient start color
    accentTo:        '#fbbf24',      // Gold gradient end color
  },
  {
    id: 2,
    badgeKey:        'home.hero.slide2.badge',
    titleKey:        'home.hero.slide2.title',
    subtitleKey:     'home.hero.slide2.subtitle',
    descriptionKey:  'home.hero.slide2.description',
    ctaKey:          'home.hero.slide2.cta',
    ctaSecondaryKey: 'home.hero.slide2.ctaSecondary',
    ctaTo:           '/about',
    ctaSecondaryTo:  '/gallery',
    bg:              hero2,
    accentFrom:      '#f59e0b',
    accentTo:        '#fcd34d',
  },
  {
    id: 3,
    badgeKey:        'home.hero.slide3.badge',
    titleKey:        'home.hero.slide3.title',
    subtitleKey:     'home.hero.slide3.subtitle',
    descriptionKey:  'home.hero.slide3.description',
    ctaKey:          'home.hero.slide3.cta',
    ctaSecondaryKey: 'home.hero.slide3.ctaSecondary',
    ctaTo:           '/contact',
    ctaSecondaryTo:  '/news',
    bg:              hero1,          // Reusing hero1 — replace with a different image if available
    accentFrom:      '#d97706',
    accentTo:        '#f59e0b',
  },
];

// ======================================================
// ===== EDIT HERE =====
// Autoplay Speed
//
// How many milliseconds each slide stays visible before
// automatically advancing to the next one.
//
// 5500 = 5.5 seconds per slide
// Minimum recommended: 3000 (3 seconds)
// ======================================================

/** Autoplay interval in milliseconds */
export const HERO_AUTOPLAY_INTERVAL = 5500;
