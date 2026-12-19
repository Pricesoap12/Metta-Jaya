import { createContext, useContext, useState, useCallback } from 'react';
import { HERO_SLIDES, HERO_AUTOPLAY_INTERVAL } from '@/data/hero';
import { NEWS, NEWS_CATEGORIES } from '@/data/news';
import { EVENTS } from '@/data/events';
import { GALLERY, GALLERY_CATEGORIES } from '@/data/gallery';
import { ACTIVITIES } from '@/data/activities';
import { TIMELINE } from '@/data/timeline';

const STORAGE_KEYS = {
  HERO:         'pmvmj-cms-hero',
  AUTOPLAY:     'pmvmj-cms-autoplay',
  NEWS:         'pmvmj-cms-news',
  NEWS_CATS:    'pmvmj-cms-news-cats',
  EVENTS:       'pmvmj-cms-events',
  GALLERY:      'pmvmj-cms-gallery',
  GALLERY_CATS: 'pmvmj-cms-gallery-cats',
  ACTIVITIES:   'pmvmj-cms-activities',
  TIMELINE:     'pmvmj-cms-timeline',
  MESSAGES:     'pmvmj-cms-messages',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { success: true };
  } catch {
    return {
      success: false,
      message: 'Penyimpanan browser penuh. Gunakan URL gambar atau kurangi ukuran data.',
    };
  }
}

const STATIC_HERO_BY_KEY = new Map(HERO_SLIDES.map((s) => [s.titleKey, s]));

function hydrateHeroList(slides) {
  return slides.map((s) => {
    if (!s.bg && s.titleKey && STATIC_HERO_BY_KEY.has(s.titleKey)) {
      return { ...s, bg: STATIC_HERO_BY_KEY.get(s.titleKey).bg };
    }
    return s;
  });
}

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [heroSlides, setHeroSlides]             = useState(() => hydrateHeroList(readStorage(STORAGE_KEYS.HERO, HERO_SLIDES)));
  const [autoplayInterval, setAutoplayState]    = useState(() => {
    const stored = Number(readStorage(STORAGE_KEYS.AUTOPLAY, HERO_AUTOPLAY_INTERVAL));
    return Number.isFinite(stored) && stored >= 2000 ? stored : HERO_AUTOPLAY_INTERVAL;
  });
  const [newsItems, setNewsItems]               = useState(() => readStorage(STORAGE_KEYS.NEWS, NEWS));
  const [newsCategories, setNewsCategories]     = useState(() => readStorage(STORAGE_KEYS.NEWS_CATS, NEWS_CATEGORIES));
  const [eventsItems, setEventsItems]           = useState(() => readStorage(STORAGE_KEYS.EVENTS, EVENTS));
  const [galleryItems, setGalleryItems]         = useState(() => readStorage(STORAGE_KEYS.GALLERY, GALLERY));
  const [galleryCategories, setGalleryCats]     = useState(() => readStorage(STORAGE_KEYS.GALLERY_CATS, GALLERY_CATEGORIES));
  const [activitiesItems, setActivitiesItems]   = useState(() => readStorage(STORAGE_KEYS.ACTIVITIES, ACTIVITIES));
  const [timelineItems, setTimelineItems]       = useState(() => readStorage(STORAGE_KEYS.TIMELINE, TIMELINE));
  const [contactMessages, setContactMessages]   = useState(() => readStorage(STORAGE_KEYS.MESSAGES, []));

  const refreshContent = useCallback(async () => {
    setHeroSlides(hydrateHeroList(readStorage(STORAGE_KEYS.HERO, HERO_SLIDES)));
    setNewsItems(readStorage(STORAGE_KEYS.NEWS, NEWS));
    setNewsCategories(readStorage(STORAGE_KEYS.NEWS_CATS, NEWS_CATEGORIES));
    setEventsItems(readStorage(STORAGE_KEYS.EVENTS, EVENTS));
    setGalleryItems(readStorage(STORAGE_KEYS.GALLERY, GALLERY));
    setGalleryCats(readStorage(STORAGE_KEYS.GALLERY_CATS, GALLERY_CATEGORIES));
    setActivitiesItems(readStorage(STORAGE_KEYS.ACTIVITIES, ACTIVITIES));
    setTimelineItems(readStorage(STORAGE_KEYS.TIMELINE, TIMELINE));
    setContactMessages(readStorage(STORAGE_KEYS.MESSAGES, []));
  }, []);

  // ── Hero CRUD ───────────────────────────────────────────────────────────────
  const setAutoplayInterval = useCallback(async (ms) => {
    const safeMs = Math.max(2000, Number(ms) || HERO_AUTOPLAY_INTERVAL);
    setAutoplayState(safeMs);
    return writeStorage(STORAGE_KEYS.AUTOPLAY, safeMs);
  }, []);

  const addHeroSlide = useCallback(async (slide) => {
    const id = Math.max(0, ...heroSlides.map((s) => Number(s.id) || 0)) + 1;
    const next = [...heroSlides, { ...slide, id, sortOrder: heroSlides.length + 1 }];
    const saved = writeStorage(STORAGE_KEYS.HERO, next);
    if (!saved.success) return saved;
    setHeroSlides(next);
    return { success: true };
  }, [heroSlides]);

  const updateHeroSlide = useCallback(async (id, patch) => {
    const next = heroSlides.map((s) => (s.id === id ? { ...s, ...patch } : s));
    const saved = writeStorage(STORAGE_KEYS.HERO, next);
    if (!saved.success) return saved;
    setHeroSlides(next);
    return { success: true };
  }, [heroSlides]);

  const removeHeroSlide = useCallback(async (id) => {
    const next = heroSlides.filter((s) => s.id !== id);
    const saved = writeStorage(STORAGE_KEYS.HERO, next);
    if (!saved.success) return saved;
    setHeroSlides(next);
    return { success: true };
  }, [heroSlides]);

  const reorderHeroSlides = useCallback(async (from, to) => {
    const next = [...heroSlides];
    const [item] = next.splice(from, 1);
    if (!item) return;
    next.splice(to, 0, item);
    const reordered = next.map((s, idx) => ({ ...s, sortOrder: idx + 1 }));
    setHeroSlides(reordered);
    writeStorage(STORAGE_KEYS.HERO, reordered);
  }, [heroSlides]);

  // ── News CRUD ───────────────────────────────────────────────────────────────
  const addNews = useCallback(async (article) => {
    const slug = article.slug.trim().toLowerCase();
    if (newsItems.some((n) => n.slug.toLowerCase() === slug)) {
      return { success: false, message: 'Slug artikel sudah digunakan.' };
    }
    const id = Math.max(0, ...newsItems.map((n) => Number(n.id) || 0)) + 1;
    const next = [
      { ...article, id, slug },
      ...newsItems.map((n) => (article.featured ? { ...n, featured: false } : n)),
    ];
    const saved = writeStorage(STORAGE_KEYS.NEWS, next);
    if (!saved.success) return saved;
    setNewsItems(next);
    return { success: true };
  }, [newsItems]);

  const updateNews = useCallback(async (id, patch) => {
    if (patch.slug !== undefined) {
      const slug = patch.slug.trim().toLowerCase();
      if (newsItems.some((n) => n.id !== id && n.slug.toLowerCase() === slug)) {
        return { success: false, message: 'Slug artikel sudah digunakan.' };
      }
    }
    const next = newsItems.map((n) => {
      if (n.id === id) {
        return {
          ...n,
          ...patch,
          ...(patch.slug !== undefined ? { slug: patch.slug.trim().toLowerCase() } : {}),
        };
      }
      return patch.featured ? { ...n, featured: false } : n;
    });
    const saved = writeStorage(STORAGE_KEYS.NEWS, next);
    if (!saved.success) return saved;
    setNewsItems(next);
    return { success: true };
  }, [newsItems]);

  const removeNews = useCallback(async (id) => {
    const next = newsItems.filter((n) => n.id !== id);
    const saved = writeStorage(STORAGE_KEYS.NEWS, next);
    if (!saved.success) return saved;
    setNewsItems(next);
    return { success: true };
  }, [newsItems]);

  const addNewsCategory = useCallback(async (cat) => {
    const cleanId = cat.id.trim().toLowerCase();
    if (newsCategories.some((c) => c.id === cleanId)) {
      return { success: false, message: 'ID kategori sudah ada.' };
    }
    const next = [...newsCategories, { ...cat, id: cleanId }];
    const saved = writeStorage(STORAGE_KEYS.NEWS_CATS, next);
    if (!saved.success) return saved;
    setNewsCategories(next);
    return { success: true };
  }, [newsCategories]);

  const removeNewsCategory = useCallback(async (id) => {
    if (id === 'all') return { success: false, message: 'Kategori Semua tidak dapat dihapus.' };
    const next = newsCategories.filter((c) => c.id !== id);
    const saved = writeStorage(STORAGE_KEYS.NEWS_CATS, next);
    if (!saved.success) return saved;
    setNewsCategories(next);
    return { success: true };
  }, [newsCategories]);

  // ── Events CRUD ─────────────────────────────────────────────────────────────
  const addEvent = useCallback(async (event) => {
    const slug = event.slug.trim().toLowerCase();
    if (eventsItems.some((e) => e.slug.toLowerCase() === slug)) {
      return { success: false, message: 'Slug event sudah digunakan.' };
    }
    const id = Math.max(0, ...eventsItems.map((e) => Number(e.id) || 0)) + 1;
    const next = [{ ...event, id, slug }, ...eventsItems];
    const saved = writeStorage(STORAGE_KEYS.EVENTS, next);
    if (!saved.success) return saved;
    setEventsItems(next);
    return { success: true };
  }, [eventsItems]);

  const updateEvent = useCallback(async (id, patch) => {
    if (patch.slug !== undefined) {
      const slug = patch.slug.trim().toLowerCase();
      if (eventsItems.some((e) => e.id !== id && e.slug.toLowerCase() === slug)) {
        return { success: false, message: 'Slug event sudah digunakan.' };
      }
    }
    const next = eventsItems.map((e) => (
      e.id === id
        ? {
            ...e,
            ...patch,
            ...(patch.slug !== undefined ? { slug: patch.slug.trim().toLowerCase() } : {}),
          }
        : e
    ));
    const saved = writeStorage(STORAGE_KEYS.EVENTS, next);
    if (!saved.success) return saved;
    setEventsItems(next);
    return { success: true };
  }, [eventsItems]);

  const removeEvent = useCallback(async (id) => {
    const next = eventsItems.filter((e) => e.id !== id);
    const saved = writeStorage(STORAGE_KEYS.EVENTS, next);
    if (!saved.success) return saved;
    setEventsItems(next);
    return { success: true };
  }, [eventsItems]);

  // ── Gallery CRUD ────────────────────────────────────────────────────────────
  const addGalleryItem = useCallback(async (item) => {
    const id = Math.max(0, ...galleryItems.map((g) => Number(g.id) || 0)) + 1;
    const next = [{ ...item, id }, ...galleryItems];
    const saved = writeStorage(STORAGE_KEYS.GALLERY, next);
    if (!saved.success) return saved;
    setGalleryItems(next);
    return { success: true };
  }, [galleryItems]);

  const updateGalleryItem = useCallback(async (id, patch) => {
    const next = galleryItems.map((g) => (g.id === id ? { ...g, ...patch } : g));
    const saved = writeStorage(STORAGE_KEYS.GALLERY, next);
    if (!saved.success) return saved;
    setGalleryItems(next);
    return { success: true };
  }, [galleryItems]);

  const removeGalleryItem = useCallback(async (id) => {
    const next = galleryItems.filter((g) => g.id !== id);
    const saved = writeStorage(STORAGE_KEYS.GALLERY, next);
    if (!saved.success) return saved;
    setGalleryItems(next);
    return { success: true };
  }, [galleryItems]);

  const addGalleryCategory = useCallback(async (cat) => {
    const cleanCat = {
      id:      cat.id.trim().toLowerCase(),
      labelId: cat.labelId.trim(),
      labelEn: (cat.labelEn || cat.labelId).trim(),
    };
    if (galleryCategories.some((c) => c.id === cleanCat.id)) {
      return { success: false, message: 'ID kategori sudah ada.' };
    }
    const next = [...galleryCategories, cleanCat];
    const saved = writeStorage(STORAGE_KEYS.GALLERY_CATS, next);
    if (!saved.success) return saved;
    setGalleryCats(next);
    return { success: true };
  }, [galleryCategories]);

  const removeGalleryCategory = useCallback(async (id) => {
    if (id === 'all') return { success: false, message: 'Kategori Semua tidak dapat dihapus.' };
    const next = galleryCategories.filter((c) => c.id !== id);
    const saved = writeStorage(STORAGE_KEYS.GALLERY_CATS, next);
    if (!saved.success) return saved;
    setGalleryCats(next);
    return { success: true };
  }, [galleryCategories]);

  // ── Activities CRUD ─────────────────────────────────────────────────────────
  const addActivity = useCallback(async (activity) => {
    const cleanId = activity.id.trim().toLowerCase();
    if (activitiesItems.some((a) => a.id === cleanId)) {
      return { success: false, message: 'ID aktivitas sudah digunakan.' };
    }
    const next = [...activitiesItems, { ...activity, id: cleanId }];
    const saved = writeStorage(STORAGE_KEYS.ACTIVITIES, next);
    if (!saved.success) return saved;
    setActivitiesItems(next);
    return { success: true };
  }, [activitiesItems]);

  const updateActivity = useCallback(async (id, patch) => {
    const next = activitiesItems.map((a) => (a.id === id ? { ...a, ...patch } : a));
    const saved = writeStorage(STORAGE_KEYS.ACTIVITIES, next);
    if (!saved.success) return saved;
    setActivitiesItems(next);
    return { success: true };
  }, [activitiesItems]);

  const removeActivity = useCallback(async (id) => {
    const next = activitiesItems.filter((a) => a.id !== id);
    const saved = writeStorage(STORAGE_KEYS.ACTIVITIES, next);
    if (!saved.success) return saved;
    setActivitiesItems(next);
    return { success: true };
  }, [activitiesItems]);

  // ── Timeline CRUD ───────────────────────────────────────────────────────────
  const addTimelineItem = useCallback(async (item) => {
    const id = Math.max(0, ...timelineItems.map((t) => Number(t.id) || 0)) + 1;
    const next = [...timelineItems, { ...item, id }];
    const saved = writeStorage(STORAGE_KEYS.TIMELINE, next);
    if (!saved.success) return saved;
    setTimelineItems(next);
    return { success: true };
  }, [timelineItems]);

  const updateTimelineItem = useCallback(async (id, patch) => {
    const next = timelineItems.map((t) => (t.id === id ? { ...t, ...patch } : t));
    const saved = writeStorage(STORAGE_KEYS.TIMELINE, next);
    if (!saved.success) return saved;
    setTimelineItems(next);
    return { success: true };
  }, [timelineItems]);

  const removeTimelineItem = useCallback(async (id) => {
    const next = timelineItems.filter((t) => t.id !== id);
    const saved = writeStorage(STORAGE_KEYS.TIMELINE, next);
    if (!saved.success) return saved;
    setTimelineItems(next);
    return { success: true };
  }, [timelineItems]);

  // ── Contact Messages ────────────────────────────────────────────────────────
  const submitContactMessage = useCallback(async ({ name, email, subject, message }) => {
    const newMsg = {
      id:        Date.now(),
      name:      name.trim(),
      email:     email.trim().toLowerCase(),
      subject:   subject.trim(),
      message:   message.trim(),
      status:    'unread',
      createdAt: new Date().toISOString(),
    };
    const next = [newMsg, ...contactMessages];
    const saved = writeStorage(STORAGE_KEYS.MESSAGES, next);
    if (!saved.success) return saved;
    setContactMessages(next);
    return { success: true };
  }, [contactMessages]);

  const getContactMessages = useCallback(async () => {
    return readStorage(STORAGE_KEYS.MESSAGES, []);
  }, []);

  const updateContactMessageStatus = useCallback(async (id, status) => {
    const next = contactMessages.map((m) => (m.id === id ? { ...m, status } : m));
    const saved = writeStorage(STORAGE_KEYS.MESSAGES, next);
    if (!saved.success) return saved;
    setContactMessages(next);
    return { success: true };
  }, [contactMessages]);

  const removeContactMessage = useCallback(async (id) => {
    const next = contactMessages.filter((m) => m.id !== id);
    const saved = writeStorage(STORAGE_KEYS.MESSAGES, next);
    if (!saved.success) return saved;
    setContactMessages(next);
    return { success: true };
  }, [contactMessages]);

  return (
    <SiteContentContext.Provider
      value={{
        loading: false,
        dbConnected: false,
        refreshContent,
        hero: {
          slides: heroSlides,
          autoplayInterval,
          setAutoplayInterval,
          add: addHeroSlide,
          update: updateHeroSlide,
          remove: removeHeroSlide,
          reorder: reorderHeroSlides,
        },
        news: {
          items: newsItems,
          categories: newsCategories,
          add: addNews,
          update: updateNews,
          remove: removeNews,
          addCategory: addNewsCategory,
          removeCategory: removeNewsCategory,
        },
        events: {
          items: eventsItems,
          add: addEvent,
          update: updateEvent,
          remove: removeEvent,
        },
        gallery: {
          items: galleryItems,
          categories: galleryCategories,
          add: addGalleryItem,
          update: updateGalleryItem,
          remove: removeGalleryItem,
          addCategory: addGalleryCategory,
          removeCategory: removeGalleryCategory,
        },
        activities: {
          items: activitiesItems,
          add: addActivity,
          update: updateActivity,
          remove: removeActivity,
        },
        timeline: {
          items: timelineItems,
          add: addTimelineItem,
          update: updateTimelineItem,
          remove: removeTimelineItem,
        },
        messages: {
          submit: submitContactMessage,
          getAll: getContactMessages,
          updateStatus: updateContactMessageStatus,
          remove: removeContactMessage,
        },
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used within SiteContentProvider');
  return ctx;
}
