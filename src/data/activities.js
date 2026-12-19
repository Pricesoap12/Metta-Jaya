/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This file contains the list of organization activities
 * displayed as cards on the homepage Activities section.
 *
 * Edit this file if you want to:
 * - Add a new activity card
 * - Remove an activity card
 * - Change the name or description of an activity
 * - Change the icon or color of an activity card
 * - Reorder the activity cards
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

// ======================================================
// ===== EDIT HERE =====
// Organization Activities
//
// Each object below is one activity card on the homepage.
// Cards appear in the order they are listed here.
//
// Property guide:
//   id            — Unique string identifier. Used internally (not displayed).
//                   Use lowercase letters and hyphens. Example: 'bakti-sosial'
//   icon          — Icon name from the Lucide icon library.
//                   Full list: https://lucide.dev/icons/
//                   The icon name must also be added to the ACTIVITY_ICONS
//                   map in src/pages/HomePage.jsx if it is not already there.
//                   Currently supported icon names:
//                     'Flower2' | 'Shirt' | 'Heart' | 'HandHeart' |
//                     'Users' | 'Gift' | 'BookOpen' | 'ClipboardList'
//   color         — Card accent color. Controls the icon background and text color.
//                   Valid values:
//                     'gold' | 'amber' | 'rose' | 'emerald' |
//                     'blue' | 'purple' | 'teal' | 'orange'
//   labelId       — Activity name shown in Indonesian
//   labelEn       — Activity name shown in English
//   descriptionId — Short description in Indonesian (shown inside the card)
//   descriptionEn — Short description in English
//
// HOW TO ADD A NEW ACTIVITY:
//   1. Copy any existing object below
//   2. Paste it at the desired position in the array
//   3. Give it a unique id
//   4. Choose an icon from https://lucide.dev/icons/
//   5. If the icon is new, add it to ACTIVITY_ICONS in src/pages/HomePage.jsx
//   6. Fill in all the fields and save
// ======================================================

export const ACTIVITIES = [
  {
    id: 'waisak',
    icon: 'Flower2',
    color: 'gold',
    labelId: 'Waisak',
    labelEn: 'Vesak',
    descriptionId:
      'Perayaan Hari Waisak bersama seluruh umat Vihara Metta Jaya dengan puja bakti, kirab, dan renungan.',
    descriptionEn:
      'Vesak Day celebration with the entire Vihara Metta Jaya community through puja, procession, and reflection.',
  },
  {
    id: 'kathina',
    icon: 'Shirt',
    color: 'amber',
    labelId: 'Kathina',
    labelEn: 'Kathina',
    descriptionId:
      'Upacara persembahan jubah Kathina kepada Sangha sebagai wujud kebaktian dan penghormatan.',
    descriptionEn:
      'Kathina robe offering ceremony to the Sangha as an expression of devotion and reverence.',
  },
  {
    id: 'puja-mahakaruna',
    icon: 'Heart',
    color: 'rose',
    labelId: 'Grand Puja Mahakaruna Dharani',
    labelEn: 'Grand Puja Mahakaruna Dharani',
    descriptionId:
      'Puja agung pembacaan Mahakaruna Dharani bersama secara massal sebagai praktik welas asih.',
    descriptionEn:
      'Grand Mahakaruna Dharani recitation as a collective practice of great compassion.',
  },
  {
    id: 'bakti-sosial',
    icon: 'HandHeart',
    color: 'emerald',
    labelId: 'Bakti Sosial',
    labelEn: 'Social Service',
    descriptionId:
      'Kegiatan bakti sosial berupa pemberian bantuan, donor darah, dan kepedulian kepada masyarakat.',
    descriptionEn:
      'Social service activities including aid distribution, blood drives, and community outreach.',
  },
  {
    id: 'youth-gathering',
    icon: 'Users',
    color: 'blue',
    labelId: 'Youth Gathering',
    labelEn: 'Youth Gathering',
    descriptionId:
      'Pertemuan dan kegiatan kebersamaan pemuda Buddhis untuk mempererat persaudaraan.',
    descriptionEn:
      'Gathering and fellowship activities for Buddhist youth to strengthen brotherhood.',
  },
  {
    id: 'charity',
    icon: 'Gift',
    color: 'purple',
    labelId: 'Charity',
    labelEn: 'Charity',
    descriptionId:
      'Program penggalangan dan penyaluran dana sosial kepada yang membutuhkan di sekitar kita.',
    descriptionEn:
      'Fundraising and social aid programs for those in need within our community.',
  },
  {
    id: 'pendidikan',
    icon: 'BookOpen',
    color: 'teal',
    labelId: 'Pendidikan',
    labelEn: 'Education',
    descriptionId:
      'Program pendidikan dan pembinaan karakter bagi generasi muda melalui kelas Dhamma dan seminar.',
    descriptionEn:
      'Education and character development programs for youth through Dhamma classes and seminars.',
  },
  {
    id: 'kepanitiaan',
    icon: 'ClipboardList',
    color: 'orange',
    labelId: 'Kepanitiaan',
    labelEn: 'Committee Activities',
    descriptionId:
      'Latihan kepemimpinan dan kerja sama tim melalui berbagai kepanitiaan acara organisasi.',
    descriptionEn:
      'Leadership training and teamwork through various event committee experiences.',
  },
];
