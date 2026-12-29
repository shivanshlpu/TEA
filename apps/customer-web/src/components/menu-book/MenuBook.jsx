import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  AlertCircle,
  RefreshCw,
  Check,
} from 'lucide-react';
import api from '../../lib/api.js';
import { useCart } from '../../context/CartContext.jsx';
import BookCover from './BookCover.jsx';
import BookCategoryTabs from './BookCategoryTabs.jsx';
import BookLeftMenuPage from './BookLeftMenuPage.jsx';
import BookRightShowcasePage from './BookRightShowcasePage.jsx';
import {
  getCategoryIconAsset,
  getCategoryName,
  itemBelongsToCategory,
  computeStoreStatus,
} from './bookUtils.js';

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return isDesktop;
}

/**
 * Directional 3D turning parchment sheet overlay animated across the book spine
 * whenever the reader flips between category chapters.
 */
function TurningPageSheetOverlay({ turn, onComplete }) {
  const isNext = turn.direction >= 0;

  return (
    <motion.div
      aria-hidden="true"
      onAnimationComplete={() => onComplete?.(turn.id)}
      initial={{
        rotateY: 0,
        opacity: 0.92,
      }}
      animate={{
        rotateY: isNext ? -172 : 172,
        opacity: [0.92, 0.78, 0.32, 0],
      }}
      transition={{
        duration: 0.36,
        ease: [0.32, 0.08, 0.24, 1],
      }}
      style={{
        transformOrigin: isNext ? 'left center' : 'right center',
        backfaceVisibility: 'hidden',
      }}
      className={`pointer-events-none absolute inset-y-0 z-40 preserve-3d w-1/2 ${
        isNext ? 'right-0 rounded-r-xl' : 'left-0 rounded-l-xl'
      }`}
    >
      <div
        className="w-full h-full border border-[#DFD2BE] book-paper-surface"
        style={{
          borderRadius: 'inherit',
          boxShadow: isNext
            ? '-10px 8px 26px rgba(58, 38, 24, 0.22)'
            : '10px 8px 26px rgba(58, 38, 24, 0.22)',
          backgroundImage: isNext
            ? 'linear-gradient(90deg, #E7DAC6 0%, #FFFDF9 18%, #F8F3E9 86%, #EDE2D1 100%)'
            : 'linear-gradient(270deg, #E7DAC6 0%, #FFFDF9 18%, #F8F3E9 86%, #EDE2D1 100%)',
        }}
      >
        <div className="h-full w-full p-6 flex flex-col justify-between opacity-45">
          <div className="flex items-center justify-between border-b border-[#E9DFD0] pb-2">
            <span className="h-2 w-20 rounded-full bg-[#D8CBB8]" />
            <span className="h-2 w-12 rounded-full bg-[#E9DFD0]" />
          </div>
          <div className="space-y-3 my-auto">
            <div className="h-3 w-3/4 rounded-full bg-[#E9DFD0]" />
            <div className="h-3 w-2/3 rounded-full bg-[#E9DFD0]" />
            <div className="h-3 w-4/5 rounded-full bg-[#E9DFD0]" />
            <div className="h-3 w-1/2 rounded-full bg-[#E9DFD0]" />
          </div>
          <div className="border-t border-[#E9DFD0] pt-2 flex justify-end">
            <span className="h-2 w-14 rounded-full bg-[#D8CBB8]" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Mobile single-page directional flip overlay (<768px).
 */
function MobileTurningSheetOverlay({ turn, onComplete }) {
  const isNext = turn.direction >= 0;

  return (
    <motion.div
      aria-hidden="true"
      onAnimationComplete={() => onComplete?.(turn.id)}
      initial={{ rotateY: 0, opacity: 0.9 }}
      animate={{
        rotateY: isNext ? -105 : 105,
        opacity: [0.9, 0.65, 0],
      }}
      transition={{ duration: 0.34, ease: [0.32, 0.08, 0.24, 1] }}
      style={{
        transformOrigin: isNext ? 'left center' : 'right center',
        backfaceVisibility: 'hidden',
      }}
      className="pointer-events-none absolute inset-0 z-40 rounded-xl border border-[#DFD2BE] book-paper-surface shadow-[0_14px_30px_rgba(58,38,24,0.2)]"
    />
  );
}

/**
 * Warm parchment skeleton spread shown if the book is opened while the catalog is loading.
 */
function BookLoadingSpread() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden border border-[#E9DFD0] book-paper-surface">
      <div className="p-5 sm:p-6 space-y-4 border-b md:border-b-0 md:border-r border-[#E9DFD0]">
        <div className="h-3 w-24 skeleton" />
        <div className="h-7 w-48 skeleton" />
        <div className="space-y-3 pt-2">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="space-y-1.5 py-1.5">
              <div className="h-4 w-3/4 skeleton" />
              <div className="h-3 w-1/2 skeleton" />
            </div>
          ))}
        </div>
      </div>

      <div className="hidden md:flex p-6 items-center justify-center">
        <div className="w-full rounded-2xl border border-[#E9DFD0] bg-[#FFFDF9] p-4 space-y-3 shadow-sm">
          <div className="aspect-[4/3] w-full rounded-lg skeleton-dark" />
          <div className="h-5 w-2/3 skeleton" />
          <div className="h-12 w-full skeleton" />
          <div className="h-10 w-full skeleton" />
        </div>
      </div>
    </div>
  );
}

/**
 * Full interactive 3D Menu Book experience for Tea Bhatti Cafe.
 * Reuses a single unfiltered SWR fetch (`api.getCategories` + `api.getMenu`) and runs all
 * chapter page flips, search filtering, and dish selection strictly in-memory.
 *
 * @param {Object} [props]
 * @param {boolean} [props.defaultOpen=false] - Whether the book starts opened or closed on the cover.
 * @param {string} [props.initialCategory=''] - Optional initial chapter category name.
 * @param {Array<Object>} [props.items] - Optional preloaded MenuItem array (skips network if supplied).
 * @param {Array<Object>} [props.categories] - Optional preloaded Category array (skips network if supplied).
 * @param {boolean} [props.loading] - Optional external loading flag when items/categories are supplied by parent.
 * @param {string|null} [props.error] - Optional external error message when items/categories are supplied by parent.
 * @param {() => void} [props.onRetry] - Optional external retry handler.
 * @param {{ isOpen: boolean, reason?: string }} [props.storeStatus] - Optional override for store status.
 * @param {(item: Object, qty: number, addOns: Array<Object>) => void} [props.onAddToOrder] - Optional add-to-cart callback.
 * @param {boolean} [props.showStoreBanner=true] - Whether to render the store closed banner above the open spread.
 * @param {boolean} [props.showToast=true] - Whether to render an internal add-to-cart toast inside MenuBook.
 * @param {string} [props.className=''] - Optional outer wrapper classes.
 */
export default function MenuBook({
  defaultOpen = false,
  initialCategory = '',
  items: itemsProp,
  categories: categoriesProp,
  loading: loadingProp,
  error: errorProp,
  onRetry,
  storeStatus: storeStatusProp,
  onAddToOrder,
  showStoreBanner = true,
  showToast = true,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();
  const { addItem, businessId, setBusinessId, businessConfig } = useCart();

  const hasExternalData =
    Array.isArray(itemsProp) ||
    Array.isArray(categoriesProp) ||
    typeof loadingProp === 'boolean';

  const [fetchedItems, setFetchedItems] = useState([]);
  const [fetchedCategories, setFetchedCategories] = useState([]);
  const [loading, setLoading] = useState(!hasExternalData);
  const [slowLoadWarning, setSlowLoadWarning] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const [isOpen, setIsOpen] = useState(Boolean(defaultOpen));
  const [activeCategory, setActiveCategory] = useState(initialCategory || '');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobilePane, setMobilePane] = useState('list');
  const [mobileRevealNonce, setMobileRevealNonce] = useState(0);
  const [showcaseDelay, setShowcaseDelay] = useState(0);
  const [pageTurn, setPageTurn] = useState(null);
  const [toast, setToast] = useState('');

  const turnCounterRef = useRef(0);
  const turnTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const spreadRef = useRef(null);
  const preloadedUrlsRef = useRef(new Set());
  const hasItemsRef = useRef(false);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    hasItemsRef.current = fetchedItems.length > 0;
  }, [fetchedItems.length]);

  const bId = businessId || '';

  const allItems = useMemo(
    () => (Array.isArray(itemsProp) ? itemsProp : fetchedItems),
    [itemsProp, fetchedItems]
  );
  const rawCategories = useMemo(
    () => (Array.isArray(categoriesProp) ? categoriesProp : fetchedCategories),
    [categoriesProp, fetchedCategories]
  );
  const effectiveLoading = typeof loadingProp === 'boolean' ? loadingProp : loading;
  const effectiveError = errorProp !== undefined ? errorProp : fetchError;

  const storeStatus = useMemo(
    () => storeStatusProp || computeStoreStatus(businessConfig),
    [storeStatusProp, businessConfig]
  );

  // Single unfiltered SWR fetch on mount / businessId resolution
  const loadBookCatalog = useCallback(async () => {
    if (hasExternalData) return;

    const reqId = ++requestSeqRef.current;
    if (!hasItemsRef.current) setLoading(true);
    setFetchError(null);

    const slowTimer = setTimeout(() => {
      if (requestSeqRef.current === reqId) {
        setSlowLoadWarning(true);
      }
    }, 3500);

    try {
      const [catRes, menuRes] = await Promise.allSettled([
        api.getCategories(bId),
        api.getMenu(bId, ''),
      ]);

      if (requestSeqRef.current !== reqId) return;

      if (catRes.status === 'fulfilled' && Array.isArray(catRes.value)) {
        setFetchedCategories(catRes.value);
      }

      if (menuRes.status === 'fulfilled') {
        const data = menuRes.value;
        const menuList = data?.items || (Array.isArray(data) ? data : []);
        setFetchedItems(menuList);

        if (data?.businessId && setBusinessId && !businessId) {
          setBusinessId(data.businessId);
          try {
            localStorage.setItem('cafeos_businessId', data.businessId);
          } catch (_) {}
        }
      } else if (menuRes.status === 'rejected') {
        throw menuRes.reason;
      }
    } catch (err) {
      if (requestSeqRef.current === reqId) {
        setFetchError(err?.message || 'Could not load menu items from server');
      }
    } finally {
      clearTimeout(slowTimer);
      if (requestSeqRef.current === reqId) {
        setSlowLoadWarning(false);
        setLoading(false);
      }
    }
  }, [bId, businessId, hasExternalData, setBusinessId]);

  const handleRetry = onRetry || loadBookCatalog;

  useEffect(() => {
    loadBookCatalog();
  }, [loadBookCatalog]);

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) clearTimeout(turnTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Build normalized chapter list from real DB categories (fallback to item categories if needed)
  const chapters = useMemo(() => {
    if (Array.isArray(rawCategories) && rawCategories.length > 0) {
      return rawCategories;
    }

    const seen = new Map();
    for (const item of allItems) {
      const catName = getCategoryName(item?.category);
      if (!catName) continue;
      const key = catName.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, {
          id: item.category?.id || key,
          name: catName,
        });
      }
    }
    return Array.from(seen.values());
  }, [rawCategories, allItems]);

  // Keep activeCategory valid once chapters resolve
  useEffect(() => {
    if (chapters.length === 0) return;

    const currentMatches = chapters.some(
      (c) =>
        String(c.name || '').trim().toLowerCase() ===
        String(activeCategory || '').trim().toLowerCase()
    );

    if (!activeCategory || !currentMatches) {
      setActiveCategory(chapters[0].name);
    }
  }, [chapters, activeCategory]);

  const activeChapterIndex = useMemo(() => {
    if (chapters.length === 0) return 0;
    const idx = chapters.findIndex(
      (c) =>
        String(c.name || '').trim().toLowerCase() ===
        String(activeCategory || '').trim().toLowerCase()
    );
    return idx >= 0 ? idx : 0;
  }, [chapters, activeCategory]);

  const currentChapterObj = chapters[activeChapterIndex] || null;
  const currentChapterName =
    currentChapterObj?.name || activeCategory || 'Chef’s Menu';

  // Items for current chapter (strictly in-memory)
  const chapterItems = useMemo(() => {
    if (!currentChapterObj) return allItems;
    return allItems.filter((item) => itemBelongsToCategory(item, currentChapterObj));
  }, [allItems, currentChapterObj]);

  // Active book search across all loaded items (strictly in-memory)
  const trimmedSearch = searchQuery.trim().toLowerCase();
  const isSearching = trimmedSearch.length > 0;

  const displayedItems = useMemo(() => {
    if (!isSearching) return chapterItems;
    return allItems.filter((item) => {
      const name = String(item?.name || '').toLowerCase();
      const desc = String(item?.description || '').toLowerCase();
      const cat = String(getCategoryName(item?.category)).toLowerCase();
      return (
        name.includes(trimmedSearch) ||
        desc.includes(trimmedSearch) ||
        cat.includes(trimmedSearch)
      );
    });
  }, [isSearching, chapterItems, allItems, trimmedSearch]);

  // Selected dish on the right showcase page
  const selectedItem = useMemo(() => {
    if (displayedItems.length === 0) return null;
    const found = displayedItems.find((item) => item.id === selectedItemId);
    if (found) return found;
    return (
      displayedItems.find((item) => item.isAvailable !== false) ||
      displayedItems[0]
    );
  }, [displayedItems, selectedItemId]);

  // Lightly preload next item's image & next category icon in memory (zero extra API calls)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof Image === 'undefined' || !isOpen) {
      return;
    }

    const preloadUrl = (url) => {
      if (!url || typeof url !== 'string' || preloadedUrlsRef.current.has(url)) {
        return;
      }
      preloadedUrlsRef.current.add(url);
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    };

    if (displayedItems.length > 1 && selectedItem) {
      const idx = displayedItems.findIndex((i) => i.id === selectedItem.id);
      const nextItem = displayedItems[(idx + 1) % displayedItems.length];
      if (nextItem?.imageUrl) {
        preloadUrl(nextItem.imageUrl);
      }
    }

    if (chapters.length > 1) {
      const nextChapter = chapters[(activeChapterIndex + 1) % chapters.length];
      const nextIcon = getCategoryIconAsset(nextChapter?.name);
      if (nextIcon) {
        preloadUrl(nextIcon);
      }
    }
  }, [isOpen, displayedItems, selectedItem, chapters, activeChapterIndex]);

  const triggerPageTurn = useCallback(
    (direction) => {
      if (prefersReducedMotion) return;
      const nextId = ++turnCounterRef.current;
      setPageTurn({ id: nextId, direction });
      if (turnTimerRef.current) clearTimeout(turnTimerRef.current);
      turnTimerRef.current = setTimeout(() => {
        setPageTurn((curr) => (curr?.id === nextId ? null : curr));
      }, 450);
    },
    [prefersReducedMotion]
  );

  const handleTurnComplete = useCallback((turnId) => {
    setPageTurn((curr) => (curr?.id === turnId ? null : curr));
  }, []);

  const handleOpenBook = (categoryName) => {
    if (categoryName) {
      setActiveCategory(categoryName);
      setSearchQuery('');
      setSelectedItemId(null);
    }
    setShowcaseDelay(prefersReducedMotion ? 0 : 0.14);
    setMobilePane('list');
    setIsOpen(true);
  };

  const handleCloseCover = () => {
    setPageTurn(null);
    setShowcaseDelay(0);
    setMobilePane('list');
    setIsOpen(false);
  };

  const handleSelectCategory = (categoryName) => {
    if (!categoryName) return;
    const nextIdx = chapters.findIndex(
      (c) =>
        String(c.name || '').trim().toLowerCase() ===
        String(categoryName).trim().toLowerCase()
    );

    const willTurn =
      (nextIdx !== -1 && nextIdx !== activeChapterIndex) || isSearching;
    if (willTurn) {
      triggerPageTurn(nextIdx !== -1 && nextIdx < activeChapterIndex ? -1 : 1);
      setShowcaseDelay(prefersReducedMotion ? 0 : 0.18);
    } else {
      setShowcaseDelay(0);
    }

    setSearchQuery('');
    setActiveCategory(categoryName);
    setSelectedItemId(null);
    setMobilePane('list');
  };

  const handlePrevChapter = () => {
    if (activeChapterIndex <= 0) return;
    const prevChapter = chapters[activeChapterIndex - 1];
    if (!prevChapter) return;
    triggerPageTurn(-1);
    setShowcaseDelay(prefersReducedMotion ? 0 : 0.18);
    setSearchQuery('');
    setActiveCategory(prevChapter.name);
    setSelectedItemId(null);
    setMobilePane('list');
  };

  const handleNextChapter = () => {
    if (activeChapterIndex >= chapters.length - 1) return;
    const nextChapter = chapters[activeChapterIndex + 1];
    if (!nextChapter) return;
    triggerPageTurn(1);
    setShowcaseDelay(prefersReducedMotion ? 0 : 0.18);
    setSearchQuery('');
    setActiveCategory(nextChapter.name);
    setSelectedItemId(null);
    setMobilePane('list');
  };

  const handleSelectDish = (item) => {
    if (!item) return;
    setShowcaseDelay(0);
    setSelectedItemId(item.id);
    if (!isDesktop) {
      setMobileRevealNonce((n) => n + 1);
      setMobilePane('showcase');
      if (spreadRef.current) {
        const rect = spreadRef.current.getBoundingClientRect();
        if (rect.top < 72) {
          spreadRef.current.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }
    }
  };

  const handleSearchChange = (val) => {
    setShowcaseDelay(0);
    setSearchQuery(val);
    setMobilePane('list');
  };

  const handleAddToOrder = (item, qty, addOns) => {
    if (onAddToOrder) {
      onAddToOrder(item, qty, addOns);
    } else {
      addItem(item, qty, addOns);
    }
    if (!showToast) return;
    setToast(`${item.name} added to cart!`);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2400);
  };

  const totalChapters = Math.max(1, chapters.length);
  const currentChapterNumber = activeChapterIndex + 1;
  const leftPageNum = isSearching ? 1 : currentChapterNumber * 2 - 1;
  const rightPageNum = isSearching ? 2 : currentChapterNumber * 2;
  const totalBookPages = chapters.length > 0 ? chapters.length * 2 : undefined;

  const hasPrevChapter = chapters.length > 1 && activeChapterIndex > 0;
  const hasNextChapter =
    chapters.length > 1 && activeChapterIndex < chapters.length - 1;

  // Cover-hinge 3D motion presets
  const coverHingeMotion = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.16 },
      }
    : {
        initial: { opacity: 0, rotateY: -22, scale: 0.97 },
        animate: { opacity: 1, rotateY: 0, scale: 1 },
        exit: {
          opacity: 0,
          rotateY: -86,
          scale: 0.96,
          transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
        },
        transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
      };

  const openSpreadMotion = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.16 },
      }
    : {
        initial: { opacity: 0, rotateY: 16, scale: 0.97 },
        animate: { opacity: 1, rotateY: 0, scale: 1 },
        exit: {
          opacity: 0,
          rotateY: -12,
          scale: 0.97,
          transition: { duration: 0.25, ease: 'easeIn' },
        },
        transition: { duration: 0.44, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div className={`w-full max-w-[1280px] mx-auto px-3 sm:px-6 py-4 sm:py-6 overflow-x-clip ${className}`}>
      {/* Animated Add-to-Order Toast */}
      <AnimatePresence>
        {showToast && toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] bg-[#203B2C] text-[#FFFDF9] px-5 py-3 rounded-xl shadow-elevated border border-[#F4A300]/40 font-body font-medium text-sm flex items-center gap-2.5"
          >
            <span className="w-5 h-5 bg-[#6A9955] rounded-full flex items-center justify-center shrink-0">
              <Check className="w-3 h-3 text-white" />
            </span>
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Perspective Stage */}
      <div className="book-perspective">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-cover"
              initial={coverHingeMotion.initial}
              animate={coverHingeMotion.animate}
              exit={coverHingeMotion.exit}
              transition={coverHingeMotion.transition}
              style={{ transformOrigin: 'left center' }}
              className="preserve-3d py-2"
            >
              <BookCover
                onOpenBook={handleOpenBook}
                categories={chapters}
                storeStatus={showStoreBanner ? storeStatus : undefined}
              />
            </motion.div>
          ) : (
            <motion.div
              key="open-spread"
              initial={openSpreadMotion.initial}
              animate={openSpreadMotion.animate}
              exit={openSpreadMotion.exit}
              transition={openSpreadMotion.transition}
              style={{ transformOrigin: 'left center' }}
              className="preserve-3d"
            >
              {/* Book Top Control Bar */}
              <div className="mb-3.5 rounded-2xl bg-[#FFFDF9] border border-[#E9DFD0] shadow-[0_6px_20px_rgba(58,38,24,0.06)] p-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={handleCloseCover}
                    className="min-h-[44px] md:min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#203B2C] hover:bg-[#294A37] text-[#FFFDF9] border border-[#16291E] text-xs font-body font-bold transition-colors active:scale-[0.98]"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#F4A300] shrink-0" />
                    <span>Close Cover</span>
                  </button>

                  {/* Chapter Indicator & Prev/Next Category Controls */}
                  <div className="inline-flex items-center gap-1 bg-[#F8F3E9] border border-[#E9DFD0] rounded-xl p-1">
                    <button
                      type="button"
                      onClick={handlePrevChapter}
                      disabled={!hasPrevChapter}
                      aria-label="Previous category chapter"
                      className="min-h-[40px] min-w-[40px] md:min-h-[32px] md:min-w-[32px] flex items-center justify-center rounded-lg bg-[#FFFDF9] border border-[#E9DFD0] text-[#3A2618] hover:text-[#E94B18] hover:border-[#E94B18] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div className="px-2 sm:px-3 text-center">
                      <span className="text-[11px] font-body font-bold text-[#203B2C] tabular-nums">
                        {isSearching
                          ? 'Search'
                          : `Chapter ${currentChapterNumber} / ${totalChapters}`}
                      </span>
                      {!isSearching && currentChapterName && (
                        <span className="hidden lg:inline text-[11px] font-body text-[#746A60] ml-1.5">
                          · {currentChapterName}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleNextChapter}
                      disabled={!hasNextChapter}
                      aria-label="Next category chapter"
                      className="min-h-[40px] min-w-[40px] md:min-h-[32px] md:min-w-[32px] flex items-center justify-center rounded-lg bg-[#FFFDF9] border border-[#E9DFD0] text-[#3A2618] hover:text-[#E94B18] hover:border-[#E94B18] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* In-Book Quick Search Input (100% In-Memory) */}
                <div className="relative w-full sm:w-64 md:w-72">
                  <Search
                    aria-hidden="true"
                    className="w-4 h-4 text-[#746A60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search across the menu book..."
                    aria-label="Search across the menu book"
                    className="w-full min-h-[44px] md:min-h-[38px] bg-[#FDFBF7] border border-[#E9DFD0] rounded-xl pl-9 pr-10 text-base md:text-xs font-body text-[#3A2618] placeholder:text-[#746A60]/75 focus:outline-none focus:ring-2 focus:ring-[#E94B18]/20 focus:border-[#E94B18] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange('')}
                      aria-label="Clear book search"
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] md:min-h-[34px] md:min-w-[34px] flex items-center justify-center rounded-lg text-[#746A60] hover:text-[#E94B18] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Store Closed / Cold-Start / Fetch Error Banners */}
              {showStoreBanner && !storeStatus.isOpen && (
                <div className="mb-3.5 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      <strong>Store Notice:</strong> {storeStatus.reason} You can still flip through our menu book, while online ordering is temporarily paused.
                    </span>
                  </div>
                  <a
                    href={businessConfig?.phoneNumber ? `tel:${businessConfig.phoneNumber}` : '#'}
                    className="text-[11px] font-bold text-amber-900 underline shrink-0 hover:text-amber-950"
                  >
                    Call Us {businessConfig?.phoneNumber ? `(${businessConfig.phoneNumber})` : ''}
                  </a>
                </div>
              )}

              {!hasExternalData && slowLoadWarning && effectiveLoading && (
                <div className="mb-3.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-amber-600 animate-spin shrink-0" />
                    <span>
                      <strong>Connecting to café server...</strong> Preparing your menu book pages.
                    </span>
                  </div>
                  <span className="text-[10px] text-amber-700 bg-amber-200/60 px-2 py-0.5 rounded-full font-bold shrink-0">
                    Warming up
                  </span>
                </div>
              )}

              {effectiveError && !effectiveLoading && allItems.length === 0 && (
                <div className="mb-3.5 text-center py-8 px-4 rounded-2xl bg-red-50/70 border border-red-200">
                  <AlertCircle className="w-9 h-9 text-red-500 mx-auto mb-2" />
                  <h3 className="text-base font-heading font-bold text-red-900 mb-1">
                    Unable to open menu catalog
                  </h3>
                  <p className="text-xs text-red-700 mb-3 max-w-md mx-auto">
                    {effectiveError}
                  </p>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E94B18] hover:bg-[#C8451F] text-white text-xs font-body font-bold transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Connection</span>
                  </button>
                </div>
              )}

              {/* Category Bookmark Strip (Mobile & Tablet <lg) */}
              {chapters.length > 0 && (
                <BookCategoryTabs
                  variant="strip"
                  categories={chapters}
                  items={allItems}
                  activeCategory={isSearching ? '' : currentChapterName}
                  onSelectCategory={handleSelectCategory}
                  className="lg:hidden mb-3"
                />
              )}

              {/* Physical Open Book Assembly + Desktop Protruding Right Ribbon Tabs */}
              <div className="lg:flex lg:items-start">
                {/* Hardcover Outer Binding Frame */}
                <div className="relative flex-1 min-w-0 rounded-2xl p-1.5 sm:p-2.5 md:p-3 book-cover-cloth border border-[#16291E] shadow-[0_24px_54px_-12px_rgba(22,41,30,0.45)]">
                  {/* Subtle Gold Trim Inside Hardcover Board */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1 rounded-[13px] border border-[#F4A300]/25"
                  />

                  {/* Multi-layer Paper Page Stack Edges Peeking Seamlessly Behind Spread */}
                  <div
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute inset-y-4 left-1.5 w-4 rounded-l-lg bg-[#E6D9C5] border-y border-l border-[#D5C6AE] shadow-inner"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute inset-y-3.5 left-2.5 w-3.5 rounded-l-lg bg-[#EFE4D3] border-y border-l border-[#DECFAF]"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute inset-y-3 left-3.5 w-3 rounded-l-lg bg-[#F5EDE1] border-y border-l border-[#E4D6C1]"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute inset-y-4 right-1.5 w-4 rounded-r-lg bg-[#E6D9C5] border-y border-r border-[#D5C6AE] shadow-inner"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute inset-y-3.5 right-2.5 w-3.5 rounded-r-lg bg-[#EFE4D3] border-y border-r border-[#DECFAF]"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden md:block pointer-events-none absolute inset-y-3 right-3.5 w-3 rounded-r-lg bg-[#F5EDE1] border-y border-r border-[#E4D6C1]"
                  />

                  {/* Inner Two-Page Spread Stage */}
                  <div ref={spreadRef} className="relative z-10 md:px-2 book-perspective scroll-mt-20">
                    {effectiveLoading && allItems.length === 0 ? (
                      <BookLoadingSpread />
                    ) : (
                      <div className="relative grid grid-cols-1 md:grid-cols-2 rounded-xl book-spread-shadow preserve-3d">
                        {/* Shaded Center Spine Gutter & Binding Thread (Desktop) */}
                        <div
                          aria-hidden="true"
                          className="hidden md:flex pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-30 flex-col items-center justify-between bg-gradient-to-r from-transparent via-[#3A2618]/20 to-transparent"
                        >
                          <span className="w-3.5 h-2 rounded-b-sm bg-[#E94B18]/85 border-x border-b border-[#F4A300]/65 shadow-sm" />
                          <span className="w-[1.5px] flex-1 bg-gradient-to-b from-[#203B2C]/30 via-[#3A2618]/30 to-[#203B2C]/30" />
                          <span className="w-3.5 h-2 rounded-t-sm bg-[#E94B18]/85 border-x border-t border-[#F4A300]/65 shadow-sm" />
                        </div>

                        {/* Directional 3D Page-Turn Sheet Overlays */}
                        <AnimatePresence>
                          {pageTurn && isDesktop && (
                            <TurningPageSheetOverlay
                              key={`desktop-turn-${pageTurn.id}`}
                              turn={pageTurn}
                              onComplete={handleTurnComplete}
                            />
                          )}
                          {pageTurn && !isDesktop && (
                            <MobileTurningSheetOverlay
                              key={`mobile-turn-${pageTurn.id}`}
                              turn={pageTurn}
                              onComplete={handleTurnComplete}
                            />
                          )}
                        </AnimatePresence>

                        {/* Left Page: Authentic Printed Menu Lines */}
                        {(isDesktop || mobilePane === 'list') && (
                          <div className="min-w-0">
                            <BookLeftMenuPage
                              categoryName={
                                isSearching
                                  ? 'All Chapters'
                                  : currentChapterName
                              }
                              items={displayedItems}
                              selectedItemId={selectedItem?.id ?? null}
                              onSelectItem={handleSelectDish}
                              searchQuery={searchQuery}
                              onSearchChange={handleSearchChange}
                              showSearch={false}
                              isSearchMode={isSearching}
                              pageNumber={leftPageNum}
                              totalPages={totalBookPages}
                              chapterIndex={isSearching ? null : currentChapterNumber}
                              onPrevPage={
                                !isSearching && hasPrevChapter
                                  ? handlePrevChapter
                                  : undefined
                              }
                              onNextPage={
                                !isSearching && hasNextChapter
                                  ? handleNextChapter
                                  : undefined
                              }
                              onBackToCover={handleCloseCover}
                              className="h-full"
                            />
                          </div>
                        )}

                        {/* Right Page: Flying Pop-Up Dish Showcase (unmounted when hidden on mobile to prevent exit flash) */}
                        {(isDesktop || mobilePane === 'showcase') && (
                          <div className="min-w-0">
                            <BookRightShowcasePage
                              selectedItem={selectedItem}
                              activeCategory={
                                isSearching
                                  ? getCategoryName(selectedItem?.category) || 'Search Results'
                                  : currentChapterName
                              }
                              onAddToOrder={handleAddToOrder}
                              onBackToList={() => setMobilePane('list')}
                              storeStatus={storeStatus}
                              pageNumber={rightPageNum}
                              totalPages={totalBookPages}
                              onPrevPage={
                                !isSearching && hasPrevChapter
                                  ? handlePrevChapter
                                  : undefined
                              }
                              onNextPage={
                                !isSearching && hasNextChapter
                                  ? handleNextChapter
                                  : undefined
                              }
                              animationNonce={mobileRevealNonce}
                              popDelay={showcaseDelay}
                              emptyTitle={
                                isSearching
                                  ? 'No matching dishes found'
                                  : 'No dishes in this chapter'
                              }
                              emptySubtitle={
                                isSearching
                                  ? `Nothing matched "${searchQuery.trim()}". Clear search or switch chapters to keep exploring.`
                                  : 'Select another category bookmark on the side to browse more items.'
                              }
                              className="h-full"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Protruding Bookmark Ribbons Along Right Edge (Desktop lg+) */}
                {chapters.length > 0 && (
                  <BookCategoryTabs
                    variant="rail"
                    categories={chapters}
                    items={allItems}
                    activeCategory={isSearching ? '' : currentChapterName}
                    onSelectCategory={handleSelectCategory}
                    className="hidden lg:block shrink-0 pt-6 -ml-0.5"
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
