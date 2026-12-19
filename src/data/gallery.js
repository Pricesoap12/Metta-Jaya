/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This file contains all photos displayed on the Gallery page.
 *
 * Edit this file if you want to:
 * - Add new photos to the gallery
 * - Remove or hide a photo
 * - Change a photo's caption
 * - Change a photo's category
 * - Change a photo's aspect ratio (square / landscape / portrait)
 * - Add or rename gallery categories (filter tabs)
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

// ======================================================
// ===== EDIT HERE =====
// Gallery Categories
//
// These are the filter tabs shown at the top of the Gallery page.
// Each object has:
//   id      — internal identifier, must match the "category" field in photos below
//   labelId — tab label in Indonesian
//   labelEn — tab label in English
//
// The 'all' category is required — it shows all photos.
//
// HOW TO ADD A NEW CATEGORY:
//   1. Add a new object here with a unique id
//   2. Use that same id in the "category" field of your photo objects below
// ======================================================

export const GALLERY_CATEGORIES = [
  { id: 'all',       labelId: 'Semua',        labelEn: 'All'       },
  { id: 'waisak',    labelId: 'Waisak',        labelEn: 'Vesak'     },
  { id: 'kathina',   labelId: 'Kathina',       labelEn: 'Kathina'   },
  { id: 'sosial',    labelId: 'Bakti Sosial',  labelEn: 'Social'    },
  { id: 'gathering', labelId: 'Gathering',     labelEn: 'Gathering' },
  { id: 'puja',      labelId: 'Puja',          labelEn: 'Puja'      },
];

// ======================================================
// ===== EDIT HERE =====
// Gallery Photos
//
// Each object below is one photo in the gallery.
// Photos are displayed in the order they appear here.
//
// Property guide:
//   id        — Unique number. Must be different for every photo.
//   category  — Must match one of the 'id' values in GALLERY_CATEGORIES above.
//   image     — Path to the photo file. Currently null (no photos yet).
//               To add a real photo:
//                 1. Place the image file inside:  src/assets/gallery/
//                 2. Add an import at the top of this file:
//                    import waisakPhoto from '@/assets/gallery/waisak-2025-01.jpg'
//                 3. Replace null with the imported variable:
//                    image: waisakPhoto
//               Recommended format : .jpg or .webp
//               Recommended size   : 800 × 800 px minimum
//               Naming convention  : [category]-[year]-[sequence].jpg
//                                    Example: waisak-2025-01.jpg
//   aspect    — Controls the photo's shape in the grid.
//               Valid values:
//                 'square'    → equal width and height (default, most common)
//                 'portrait'  → taller than wide (spans 2 rows in the grid)
//                 'landscape' → wider than tall (same height as square in grid)
//   captionId — Photo caption in Indonesian (shown on hover)
//   captionEn — Photo caption in English (shown on hover)
//   altId     — Image description for screen readers (Indonesian)
//   altEn     — Image description for screen readers (English)
//
// HOW TO ADD A NEW PHOTO:
//   1. Place the image in  src/assets/gallery/
//   2. Import it at the top of this file
//   3. Copy one of the objects below and paste it at the correct position
//   4. Give it the next id number
//   5. Fill in all the fields
//   6. Save — the gallery updates automatically
// ======================================================

export const GALLERY = [];

