/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This is the single source of truth for the navigation menu.
 *
 * Edit this file if you want to:
 * - Add a new menu item
 * - Remove a menu item
 * - Rename a menu item
 * - Reorder menu items
 *
 * Both the Navbar and the Footer read from this file,
 * so any change here is automatically reflected in both places.
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

// ======================================================
// ===== EDIT HERE =====
// Navigation Menu Items
//
// Each object below is one menu item.
// Items appear in the order listed — left to right in the navbar,
// top to bottom in the mobile drawer and footer.
//
// Property guide:
//   to       — URL path the link points to.
//              Must start with '/'. Examples: '/', '/about', '/news'
//   labelKey — Translation key for the menu label text.
//              The actual text is stored in:
//                src/locales/id.json  (Indonesian)
//                src/locales/en.json  (English)
//   end      — Set to true ONLY for the Home item ('/').
//              This prevents the Home link from staying "active"
//              on every page. All other items should use false.
//
// HOW TO ADD A NEW MENU ITEM:
//   1. Add a new object to this array in the desired position
//   2. Choose a URL path (e.g. '/membership')
//   3. Choose a translation key (e.g. 'nav.membership')
//   4. Add that key and its text to src/locales/id.json
//   5. Add that key and its text to src/locales/en.json
//   6. Create the page component at src/pages/MembershipPage.jsx
//   7. Register the route in src/routes/index.jsx
//
// HOW TO REMOVE A MENU ITEM:
//   Simply delete its object from this array.
//   The link will disappear from both Navbar and Footer immediately.
// ======================================================

export const NAV_LINKS = [
  { to: '/',        labelKey: 'nav.home',    end: true  }, // Home — 'end: true' is important here
  { to: '/about',   labelKey: 'nav.about',   end: false },
  { to: '/news',    labelKey: 'nav.news',    end: false },
  { to: '/events',  labelKey: 'nav.events',  end: false },
  { to: '/gallery', labelKey: 'nav.gallery', end: false },
  { to: '/contact', labelKey: 'nav.contact', end: false },
];
