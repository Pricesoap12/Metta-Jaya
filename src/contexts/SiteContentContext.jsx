import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HERO_SLIDES, HERO_AUTOPLAY_INTERVAL } from '@/data/hero';
import { NEWS, NEWS_CATEGORIES }              from '@/data/news';
import { EVENTS }                             from '@/data/events';
import { GALLERY, GALLERY_CATEGORIES }        from '@/data/gallery';
import { ACTIVITIES }                         from '@/data/activities';
import { TIMELINE }                           from '@/data/timeline';
import { onAuthStateChanged } from 'firebase/auth';
import { auth }               from '@/lib/firebase';
import {
  getCollection,
  getDocument,
  addDocument,
  setDocument,
  updateDocument,
  deleteDocument,
  subscribeCollection,
  seedCollection,
} from '@/lib/firestore';

const STAFF_ROLES = ['superadmin', 'ketua_umum', 'sekretaris'];

// ── Koleksi Firestore ─────────────────────────────────────────────────────
const COL = {
  HERO:         'site_config',   // dokumen tunggal: site_config/hero
  NEWS:         'news',
  NEWS_CATS:    'news_categories',
  EVENTS:       'events',
  GALLERY:      'gallery',
  GALLERY_CATS: 'gallery_categories',
  ACTIVITIES:   'activities',
  TIMELINE:     'timeline',
  MESSAGES:     'messages',
};

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [loading,           setLoading]       = useState(true);
  const [heroSlides,        setHeroSlides]     = useState(HERO_SLIDES);
  const [autoplayInterval,  setAutoplayState]  = useState(HERO_AUTOPLAY_INTERVAL);
  const [newsItems,         setNewsItems]      = useState(NEWS);
  const [newsCategories,    setNewsCategories] = useState(NEWS_CATEGORIES);
  const [eventsItems,       setEventsItems]    = useState(EVENTS);
  const [galleryItems,      setGalleryItems]   = useState(GALLERY);
  const [galleryCategories, setGalleryCats]    = useState(GALLERY_CATEGORIES);
  const [activitiesItems,   setActivitiesItems]= useState(ACTIVITIES);
  const [timelineItems,     setTimelineItems]  = useState(TIMELINE);
  const [contactMessages,   setContactMessages]= useState([]);

  // ── Subscribe realtime konten publik saat mount ─────────────────────────
  useEffect(() => {
    let unsubs = [];

    async function init() {
      setLoading(true);

      // Hero config — dokumen tunggal
      const heroCfg = await getDocument(COL.HERO, 'hero');
      if (heroCfg) {
        setHeroSlides(heroCfg.slides    ?? HERO_SLIDES);
        setAutoplayState(heroCfg.autoplay ?? HERO_AUTOPLAY_INTERVAL);
      }

      // Subscribe realtime ke semua collection konten publik
      unsubs.push(subscribeCollection(COL.NEWS,         setNewsItems,       'createdAt'));
      unsubs.push(subscribeCollection(COL.NEWS_CATS,    setNewsCategories));
      unsubs.push(subscribeCollection(COL.EVENTS,       setEventsItems,     'createdAt'));
      unsubs.push(subscribeCollection(COL.GALLERY,      setGalleryItems,    'createdAt'));
      unsubs.push(subscribeCollection(COL.GALLERY_CATS, setGalleryCats));
      unsubs.push(subscribeCollection(COL.ACTIVITIES,   setActivitiesItems));
      unsubs.push(subscribeCollection(COL.TIMELINE,     setTimelineItems));

      setLoading(false);
    }

    init();
    return () => unsubs.forEach((u) => u());
  }, []);

  // ── Subscribe messages & seed awal hanya untuk staff yang login ──────────
  useEffect(() => {
    let unsubMessages = null;
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubMessages) {
        unsubMessages();
        unsubMessages = null;
      }

      if (!user) {
        setContactMessages([]);
        return;
      }

      try {
        const idTokenResult = await user.getIdTokenResult(false);
        const role = idTokenResult.claims.role ?? '';
        if (!STAFF_ROLES.includes(role)) {
          setContactMessages([]);
          return;
        }

        // Seed data awal jika Firestore masih kosong (hanya dijalankan oleh staff)
        await Promise.all([
          seedCollection(COL.NEWS_CATS,    NEWS_CATEGORIES,    'id'),
          seedCollection(COL.GALLERY_CATS, GALLERY_CATEGORIES, 'id'),
          seedCollection(COL.ACTIVITIES,   ACTIVITIES,         'id'),
        ]);

        unsubMessages = subscribeCollection(COL.MESSAGES, setContactMessages, 'createdAt');
      } catch (err) {
        console.error('SiteContentContext staff subscription:', err);
        setContactMessages([]);
      }
    });

    return () => {
      unsubAuth();
      if (unsubMessages) unsubMessages();
    };
  }, []);

  const refreshContent = useCallback(async () => {
    const heroCfg = await getDocument(COL.HERO, 'hero');
    if (heroCfg) {
      setHeroSlides(heroCfg.slides    ?? HERO_SLIDES);
      setAutoplayState(heroCfg.autoplay ?? HERO_AUTOPLAY_INTERVAL);
    }
  }, []);

  // ── Helper simpan hero config ────────────────────────────────────────────
  const saveHeroConfig = useCallback(async (slides, autoplay) => {
    return setDocument(COL.HERO, 'hero', { slides, autoplay });
  }, []);

  // ── Hero CRUD ────────────────────────────────────────────────────────────
  const setAutoplayInterval = useCallback(async (ms) => {
    const safe = Math.max(2000, Number(ms) || HERO_AUTOPLAY_INTERVAL);
    const res  = await saveHeroConfig(heroSlides, safe);
    if (res.success) setAutoplayState(safe);
    return res;
  }, [heroSlides, saveHeroConfig]);

  const addHeroSlide = useCallback(async (slide) => {
    const next = [...heroSlides, { ...slide, id: Date.now(), sortOrder: heroSlides.length + 1 }];
    const res  = await saveHeroConfig(next, autoplayInterval);
    if (res.success) setHeroSlides(next);
    return res;
  }, [heroSlides, autoplayInterval, saveHeroConfig]);

  const updateHeroSlide = useCallback(async (id, patch) => {
    const next = heroSlides.map((s) => (s.id === id ? { ...s, ...patch } : s));
    const res  = await saveHeroConfig(next, autoplayInterval);
    if (res.success) setHeroSlides(next);
    return res;
  }, [heroSlides, autoplayInterval, saveHeroConfig]);

  const removeHeroSlide = useCallback(async (id) => {
    const next = heroSlides.filter((s) => s.id !== id);
    const res  = await saveHeroConfig(next, autoplayInterval);
    if (res.success) setHeroSlides(next);
    return res;
  }, [heroSlides, autoplayInterval, saveHeroConfig]);

  const reorderHeroSlides = useCallback(async (from, to) => {
    const next = [...heroSlides];
    const [item] = next.splice(from, 1);
    if (!item) return;
    next.splice(to, 0, item);
    const reordered = next.map((s, idx) => ({ ...s, sortOrder: idx + 1 }));
    setHeroSlides(reordered);
    saveHeroConfig(reordered, autoplayInterval);
  }, [heroSlides, autoplayInterval, saveHeroConfig]);

  // ── News CRUD ────────────────────────────────────────────────────────────
  const addNews = useCallback(async (article) => {
    const slug = article.slug.trim().toLowerCase();
    if (newsItems.some((n) => n.slug?.toLowerCase() === slug)) {
      return { success: false, message: 'Slug artikel sudah digunakan.' };
    }
    // Jika featured, hapus featured dari artikel lain dulu
    if (article.featured) {
      const featured = newsItems.find((n) => n.featured);
      if (featured) await updateDocument(COL.NEWS, featured.id, { featured: false });
    }
    return addDocument(COL.NEWS, { ...article, slug });
  }, [newsItems]);

  const updateNews = useCallback(async (id, patch) => {
    if (patch.slug !== undefined) {
      const slug = patch.slug.trim().toLowerCase();
      if (newsItems.some((n) => n.id !== id && n.slug?.toLowerCase() === slug)) {
        return { success: false, message: 'Slug artikel sudah digunakan.' };
      }
      patch = { ...patch, slug };
    }
    if (patch.featured) {
      const featured = newsItems.find((n) => n.featured && n.id !== id);
      if (featured) await updateDocument(COL.NEWS, featured.id, { featured: false });
    }
    return updateDocument(COL.NEWS, id, patch);
  }, [newsItems]);

  const removeNews        = useCallback((id)  => deleteDocument(COL.NEWS, id),         []);
  const addNewsCategory   = useCallback(async (cat) => {
    const cleanId = cat.id.trim().toLowerCase();
    if (newsCategories.some((c) => c.id === cleanId)) {
      return { success: false, message: 'ID kategori sudah ada.' };
    }
    return setDocument(COL.NEWS_CATS, cleanId, { ...cat, id: cleanId });
  }, [newsCategories]);
  const removeNewsCategory = useCallback(async (id) => {
    if (id === 'all') return { success: false, message: 'Kategori Semua tidak dapat dihapus.' };
    return deleteDocument(COL.NEWS_CATS, id);
  }, []);

  // ── Events CRUD ──────────────────────────────────────────────────────────
  const addEvent = useCallback(async (event) => {
    const slug = event.slug.trim().toLowerCase();
    if (eventsItems.some((e) => e.slug?.toLowerCase() === slug)) {
      return { success: false, message: 'Slug event sudah digunakan.' };
    }
    return addDocument(COL.EVENTS, { ...event, slug });
  }, [eventsItems]);

  const updateEvent = useCallback(async (id, patch) => {
    if (patch.slug !== undefined) {
      const slug = patch.slug.trim().toLowerCase();
      if (eventsItems.some((e) => e.id !== id && e.slug?.toLowerCase() === slug)) {
        return { success: false, message: 'Slug event sudah digunakan.' };
      }
      patch = { ...patch, slug };
    }
    return updateDocument(COL.EVENTS, id, patch);
  }, [eventsItems]);

  const removeEvent = useCallback((id) => deleteDocument(COL.EVENTS, id), []);

  // ── Gallery CRUD ─────────────────────────────────────────────────────────
  const addGalleryItem     = useCallback((item) => addDocument(COL.GALLERY, item),          []);
  const updateGalleryItem  = useCallback((id, patch) => updateDocument(COL.GALLERY, id, patch), []);
  const removeGalleryItem  = useCallback((id) => deleteDocument(COL.GALLERY, id),           []);

  const addGalleryCategory = useCallback(async (cat) => {
    const cleanCat = {
      id:      cat.id.trim().toLowerCase(),
      labelId: cat.labelId.trim(),
      labelEn: (cat.labelEn || cat.labelId).trim(),
    };
    if (galleryCategories.some((c) => c.id === cleanCat.id)) {
      return { success: false, message: 'ID kategori sudah ada.' };
    }
    return setDocument(COL.GALLERY_CATS, cleanCat.id, cleanCat);
  }, [galleryCategories]);

  const removeGalleryCategory = useCallback(async (id) => {
    if (id === 'all') return { success: false, message: 'Kategori Semua tidak dapat dihapus.' };
    return deleteDocument(COL.GALLERY_CATS, id);
  }, []);

  // ── Activities CRUD ──────────────────────────────────────────────────────
  const addActivity = useCallback(async (activity) => {
    const cleanId = activity.id.trim().toLowerCase();
    if (activitiesItems.some((a) => a.id === cleanId)) {
      return { success: false, message: 'ID aktivitas sudah digunakan.' };
    }
    return setDocument(COL.ACTIVITIES, cleanId, { ...activity, id: cleanId });
  }, [activitiesItems]);

  const updateActivity = useCallback((id, patch) => updateDocument(COL.ACTIVITIES, id, patch), []);
  const removeActivity = useCallback((id) => deleteDocument(COL.ACTIVITIES, id),               []);

  // ── Timeline CRUD ────────────────────────────────────────────────────────
  const addTimelineItem    = useCallback((item) => addDocument(COL.TIMELINE, item),                []);
  const updateTimelineItem = useCallback((id, patch) => updateDocument(COL.TIMELINE, id, patch),  []);
  const removeTimelineItem = useCallback((id) => deleteDocument(COL.TIMELINE, id),                []);

  // ── Contact Messages ─────────────────────────────────────────────────────
  const submitContactMessage = useCallback(async ({ name, email, subject, message }) => {
    return addDocument(COL.MESSAGES, {
      name:    name.trim(),
      email:   email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      status:  'unread',
    });
  }, []);

  const getContactMessages = useCallback(async () => {
    return getCollection(COL.MESSAGES, 'createdAt');
  }, []);

  const updateContactMessageStatus = useCallback(async (id, status) => {
    return updateDocument(COL.MESSAGES, id, { status });
  }, []);

  const removeContactMessage = useCallback(async (id) => {
    return deleteDocument(COL.MESSAGES, id);
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        loading,
        dbConnected: true,
        refreshContent,
        hero: {
          slides: heroSlides,
          autoplayInterval,
          setAutoplayInterval,
          add:     addHeroSlide,
          update:  updateHeroSlide,
          remove:  removeHeroSlide,
          reorder: reorderHeroSlides,
        },
        news: {
          items:          newsItems,
          categories:     newsCategories,
          add:            addNews,
          update:         updateNews,
          remove:         removeNews,
          addCategory:    addNewsCategory,
          removeCategory: removeNewsCategory,
        },
        events: {
          items:  eventsItems,
          add:    addEvent,
          update: updateEvent,
          remove: removeEvent,
        },
        gallery: {
          items:          galleryItems,
          categories:     galleryCategories,
          add:            addGalleryItem,
          update:         updateGalleryItem,
          remove:         removeGalleryItem,
          addCategory:    addGalleryCategory,
          removeCategory: removeGalleryCategory,
        },
        activities: {
          items:  activitiesItems,
          add:    addActivity,
          update: updateActivity,
          remove: removeActivity,
        },
        timeline: {
          items:  timelineItems,
          add:    addTimelineItem,
          update: updateTimelineItem,
          remove: removeTimelineItem,
        },
        messages: {
          items:        contactMessages,
          submit:       submitContactMessage,
          getAll:       getContactMessages,
          updateStatus: updateContactMessageStatus,
          remove:       removeContactMessage,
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
