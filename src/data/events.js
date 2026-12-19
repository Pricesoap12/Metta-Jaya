/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This file contains all events displayed on the Events page
 * and the homepage upcoming-event section.
 *
 * Edit this file if you want to:
 * - Add a new event
 * - Edit an event's title, description, date, or location
 * - Change an event's status (upcoming / past / cancelled)
 * - Add a photo to an event
 * - Add a registration link to an event
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

// ======================================================
// ===== EDIT HERE =====
// Events
//
// Each object below is one event.
//
// The homepage shows the FIRST event with status 'upcoming'.
// The Events page splits events into "Upcoming" and "Past" sections
// based on the status field.
//
// Property guide:
//   id              — Unique number. Must be different for every event.
//   slug            — URL-friendly identifier for the event.
//                     Use lowercase letters, numbers, and hyphens. No spaces.
//   status          — Controls which section the event appears in.
//                     Valid values:
//                       'upcoming'  → shown in Upcoming section (also on homepage)
//                       'ongoing'   → shown in Upcoming section
//                       'past'      → shown in Past Events section
//                       'cancelled' → shown in Past Events section with cancelled badge
//   titleId         — Event name in Indonesian
//   titleEn         — Event name in English
//   descriptionId   — Full event description in Indonesian
//   descriptionEn   — Full event description in English
//   date            — Event date in YYYY-MM-DD format (e.g. '2025-09-14')
//   timeId          — Event time shown in Indonesian context (e.g. '08.00 – 12.00 WIB')
//   timeEn          — Event time shown in English context (e.g. '08:00 – 12:00 WIB')
//   locationId      — Venue name in Indonesian
//   locationEn      — Venue name in English
//   image           — Path to event photo. Currently null (no photo yet).
//                     To add a photo, import it at the top of this file and
//                     replace null with the imported variable.
//   imageAltId      — Image description for screen readers (Indonesian)
//   imageAltEn      — Image description for screen readers (English)
//   registrationUrl — URL to an online registration form, or null if not applicable.
//
// HOW TO ADD A NEW EVENT:
//   1. Copy one of the event objects below
//   2. Paste it at the TOP of the array (upcoming events should come first)
//   3. Give it a new id (increment the highest existing id)
//   4. Set status: 'upcoming' if the event hasn't happened yet
//   5. Fill in all other fields
//   6. Save the file — the website updates automatically
//
// HOW TO MARK AN EVENT AS PAST:
//   Simply change  status: 'upcoming'  to  status: 'past'
// ======================================================

export const EVENTS = [];

