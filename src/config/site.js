/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This is the central configuration file for the PMVMJ website.
 * It is the single source of truth for organization identity,
 * contact information, social media links, and SEO settings.
 *
 * Edit this file if you want to:
 * - Change the organization name or slogan
 * - Update the email address
 * - Update the physical address
 * - Update the Google Maps link
 * - Add, remove, or update social media accounts
 * - Change SEO title or description
 * - Change the website URL
 *
 * This file is used by:
 *   - src/components/Footer.jsx      (logo, slogan, social icons, quick links)
 *   - src/pages/ContactPage.jsx      (email, address, map, social cards)
 *
 * IMPORTANT: This file is plain JavaScript — do NOT put JSX (HTML tags)
 * directly here. React icon components are imported from their own files.
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

import { Instagram, Youtube, Facebook } from 'lucide-react';
// TikTokIcon lives in its own .jsx file because it contains SVG markup
import { TikTokIcon } from '@/components/icons/TikTokIcon';

// ======================================================
// ===== EDIT HERE =====
// Organization Identity
//
// These values appear throughout the website:
// footer brand column, welcome section, meta tags, etc.
// ======================================================

export const ORGANIZATION = {
  /** Full official name of the organization */
  fullName: 'Persaudaraan Muda Mudi Vihara Metta Jaya',

  /** Short name / abbreviation shown in the navbar and footer */
  shortName: 'PMVMJ',

  /** Primary slogan — shown in the footer and the homepage quote card */
  slogan: 'Metta Jaya, Jayakanlah Metta',

  /** Secondary tagline — used in some sections */
  tagline: 'Bersama Tumbuh, Bersama Berkarya',

  /**
   * Short description — shown in the footer and used as the default
   * meta description for SEO. Keep it under 160 characters.
   */
  description:
    'Organisasi kepemudaan Buddhis yang aktif, kreatif, dan penuh semangat dari Vihara Metta Jaya.',

  /** Year the organization was founded — shown in the homepage stats */
  foundedYear: '1998',

  /** Approximate number of active members — shown in the homepage stats */
  activeMembers: '100+',

  /** Average number of activities per year — shown in the homepage stats */
  activitiesPerYear: '20+',
};

// ======================================================
// ===== EDIT HERE =====
// Contact Information
//
// Shown on the Contact page (address card and Google Maps embed).
// ======================================================

export const CONTACT = {
  /** Official email address */
  email: 'pmvmettajaya97@gmail.com',

  /** Physical street address */
  address: 'Jl. Selam No. 24 - 26',

  /** Location name shown as a label */
  locationName: 'Vihara Metta Jaya',

  /**
   * Google Maps share link — opens in a new tab when the user clicks
   * "Lihat di Google Maps". Get this from Google Maps → Share → Copy link.
   */
  googleMapsUrl: 'https://maps.app.goo.gl/dwCNxgy1xogvbEUa9',

  /**
   * Google Maps embed URL — used for the iframe map on the Contact page.
   * To get a fresh embed URL:
   *   1. Go to Google Maps and find the location
   *   2. Click Share → Embed a map
   *   3. Copy the src="..." value from the iframe code
   */
  googleMapsEmbed:
    'https://maps.google.com/maps?q=Jl.+Selam+No.+24-26&output=embed&z=16',
};

// ======================================================
// ===== EDIT HERE =====
// Social Media Links
//
// These appear in the Footer (icon row + text list) and
// on the Contact page (social media cards).
//
// Each object represents one social media platform.
// To add a new platform: copy an existing object and update all fields.
// To remove a platform: delete its object from the array.
// To reorder: drag the objects into the desired order.
//
// Property guide:
//   id         — Unique identifier (lowercase, no spaces)
//   label      — Platform display name (e.g. 'Instagram')
//   handle     — Account handle shown on the Contact page (e.g. '@mettajaya')
//   href       — Full URL to the social media profile
//   icon       — Lucide icon component (imported at the top of this file)
//                For platforms not in Lucide, create a custom icon in:
//                src/components/icons/  (see TikTokIcon.jsx for an example)
//   hoverColor — Tailwind classes for the footer icon hover color
//   iconBg     — Tailwind gradient classes for the icon background on Contact page
//   cardBg     — Tailwind gradient classes for the card background on Contact page
//   textColor  — Tailwind text color for the handle text on Contact page
//   borderColor — Tailwind border color for the card on Contact page
// ======================================================

export const SOCIAL_LINKS = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@mettajaya',
    href: 'https://www.instagram.com/mettajaya/',
    icon: Instagram,
    hoverColor: 'hover:text-pink-400 hover:border-pink-400/50',
    iconBg: 'from-pink-500 to-rose-500',
    cardBg: 'bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20',
    textColor: 'text-pink-600 dark:text-pink-400',
    borderColor: 'border-pink-200 dark:border-pink-800/40',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: 'PMV Metta Jaya',
    href: 'https://www.youtube.com/@pmvmettajaya730',
    icon: Youtube,
    hoverColor: 'hover:text-red-400 hover:border-red-400/50',
    iconBg: 'from-red-500 to-red-600',
    cardBg: 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20',
    textColor: 'text-red-600 dark:text-red-400',
    borderColor: 'border-red-200 dark:border-red-800/40',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Vihara Metta Jaya',
    href: 'https://web.facebook.com/vihara.mettajaya.9/',
    icon: Facebook,
    hoverColor: 'hover:text-blue-400 hover:border-blue-400/50',
    iconBg: 'from-blue-500 to-blue-600',
    cardBg: 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20',
    textColor: 'text-blue-600 dark:text-blue-400',
    borderColor: 'border-blue-200 dark:border-blue-800/40',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@metta_jaya',
    href: 'https://www.tiktok.com/@metta_jaya',
    icon: TikTokIcon,
    hoverColor: 'hover:text-neutral-100 hover:border-neutral-400/50',
    iconBg: 'from-neutral-800 to-neutral-900',
    cardBg: 'bg-gradient-to-br from-neutral-50 to-slate-50 dark:from-neutral-800/40 dark:to-slate-800/40',
    textColor: 'text-neutral-700 dark:text-neutral-300',
    borderColor: 'border-neutral-200 dark:border-neutral-700/40',
  },
];

// ======================================================
// ===== EDIT HERE =====
// SEO & Meta Tag Defaults
//
// These values are used for browser tab titles and search engine
// descriptions. Update them if the organization name or website
// URL changes.
// ======================================================

export const DEFAULT_SEO = {
  /** Short name used as the site identifier in tab titles */
  siteName: 'PMVMJ',

  /**
   * Template for page titles. %s is replaced by the page name.
   * Example: 'Berita — PMVMJ'
   */
  titleTemplate: '%s — PMVMJ',

  /** Default title used when no page-specific title is set */
  defaultTitle: 'PMVMJ — Persaudaraan Muda Mudi Vihara Metta Jaya',

  /** Default meta description for search engines (max 160 characters) */
  defaultDescription:
    'Website resmi Persaudaraan Muda Mudi Vihara Metta Jaya (PMVMJ). Organisasi pemuda Buddhis yang aktif, kreatif, dan penuh semangat.',

  /** Keywords for search engine optimization */
  keywords: 'PMVMJ, Vihara Metta Jaya, pemuda buddhis, organisasi pemuda, Buddhist youth',

  /** Author shown in meta tags */
  author: 'PMVMJ',

  /** The live website URL — update if the domain ever changes */
  siteUrl: 'https://www.pmvmettajaya.my.id',

  /** Brand color used in browser chrome on mobile */
  themeColor: '#f59e0b',
};
