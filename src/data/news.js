/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This file contains all news articles displayed on the
 * News page and the homepage news preview section.
 *
 * Edit this file if you want to:
 * - Add a new news article
 * - Edit an existing article title or summary
 * - Change an article's date or author
 * - Change an article's category
 * - Mark an article as "featured" (shown as the hero card)
 * - Add a real photo to an article (replace null with an image path)
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

// ======================================================
// ===== EDIT HERE =====
// News Categories
//
// These are the filter tabs shown on the News page.
// Each object has:
//   id      — internal identifier, used in article objects below
//   labelId — label shown when Indonesian language is active
//   labelEn — label shown when English language is active
//
// If you add a new category here, also use that same id
// in articles below (in the "category" field).
// ======================================================

export const NEWS_CATEGORIES = [
  { id: 'all',         labelId: 'Semua',        labelEn: 'All'           },
  { id: 'kegiatan',    labelId: 'Kegiatan',      labelEn: 'Activities'   },
  { id: 'pengumuman',  labelId: 'Pengumuman',    labelEn: 'Announcement' },
  { id: 'dokumentasi', labelId: 'Dokumentasi',   labelEn: 'Documentation'},
  { id: 'inspirasi',   labelId: 'Inspirasi',     labelEn: 'Inspiration'  },
];

// ======================================================
// ===== EDIT HERE =====
// News Articles
//
// Each object below is one news article.
// Articles are displayed in the order they appear here —
// put the most recent articles at the TOP of the array.
//
// Property guide:
//   id         — Unique number. Must be different for every article.
//   slug       — URL-friendly name, used in the article URL.
//                Example: 'perayaan-waisak-2025' → /news/perayaan-waisak-2025
//                Use lowercase letters, numbers, and hyphens only. No spaces.
//   featured   — Set to true for ONE article to show it as the featured card.
//                Only one article should have featured: true at a time.
//   category   — Must match one of the 'id' values in NEWS_CATEGORIES above.
//                Valid values: 'kegiatan' | 'pengumuman' | 'dokumentasi' | 'inspirasi'
//   titleId    — Article title in Indonesian
//   titleEn    — Article title in English
//   excerptId  — Short summary in Indonesian (shown in article cards)
//   excerptEn  — Short summary in English
//   date       — Publication date in YYYY-MM-DD format (e.g. '2025-08-17')
//   authorId   — Author name shown in Indonesian context
//   authorEn   — Author name shown in English context
//   image      — Path to the article image.
//                Currently null (no photo yet).
//                To add a photo: import it at the top of this file and
//                replace null with the imported variable.
//                Example: image: waisakPhoto
//   imageAltId — Image description for screen readers (Indonesian)
//   imageAltEn — Image description for screen readers (English)
//
// HOW TO ADD A NEW ARTICLE:
//   1. Copy the last article object in this array
//   2. Paste it at the TOP of the array (above the first item)
//   3. Increment the id by 1
//   4. Fill in all the fields
//   5. Save the file — the website updates automatically
// ======================================================

export const NEWS = [];

