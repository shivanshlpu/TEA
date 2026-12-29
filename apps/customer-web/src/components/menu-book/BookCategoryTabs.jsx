import React from 'react';
import { BookOpen, Bookmark } from 'lucide-react';
import { itemBelongsToCategory } from './bookUtils.js';

/**
 * Resolves the real item count for a DB category from precomputed fields or in-memory items.
 */
function resolveCategoryCount(cat, items) {
  if (typeof cat?.count === 'number') return cat.count;
  if (typeof cat?.itemCount === 'number') return cat.itemCount;
  if (typeof cat?._count?.menuItems === 'number') return cat._count.menuItems;
  if (!Array.isArray(items)) return null;

  return items.filter((item) => itemBelongsToCategory(item, cat)).length;
}

/**
 * Checks whether a category matches the currently active chapter key.
 */
function matchesActiveCategory(cat, activeCategory) {
  if (!activeCategory) return false;
  const target = String(activeCategory).trim().toLowerCase();
  const byName = String(cat?.name || '').trim().toLowerCase() === target;
  const byId = cat?.id !== undefined && String(cat.id).trim().toLowerCase() === target;
  return byName || byId;
}

const LAYOUT_STYLES = {
  strip: {
    container: 'flex items-center gap-2 overflow-x-auto scrollbar-none snap-x py-1 max-w-full',
    tabBase: 'min-h-[44px] shrink-0 snap-start inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-body font-bold transition-transform duration-150 active:scale-[0.97]',
    coverTab: 'bg-[#203B2C] hover:bg-[#294A37] text-[#FFFDF9] border-[#16291E] ring-1 ring-inset ring-[#F4A300]/40',
    activeTab: 'bg-[#E94B18] border-[#C8451F] text-[#FFFDF9] shadow-[0_4px_12px_rgba(233,75,24,0.22)]',
    inactiveTab: 'bg-[#F8F3E9] hover:bg-[#F4ECE0] border-[#EAE0D1] text-[#4A382A]',
    inactiveCount: 'bg-[#E9DFD0] text-[#746A60]',
    inactiveMarker: 'text-[#203B2C]/55',
    labelClass: 'whitespace-nowrap',
  },
  rail: {
    container: 'flex flex-col gap-1.5 max-h-[74vh] overflow-y-auto scrollbar-none py-3 pr-5',
    tabBase: 'min-h-[44px] text-left rounded-r-xl rounded-l-none border-y border-r pl-3 pr-3.5 py-2 flex items-center justify-between gap-2.5 transition-transform duration-200',
    coverTab: 'bg-[#203B2C] hover:bg-[#294A37] text-[#FFFDF9] border-[#16291E] ring-1 ring-inset ring-[#F4A300]/40 hover:translate-x-1',
    activeTab: 'bg-[#E94B18] border-[#C8451F] text-[#FFFDF9] translate-x-1.5 shadow-[4px_4px_14px_rgba(233,75,24,0.22)]',
    inactiveTab: 'bg-[#203B2C] hover:bg-[#294A37] border-[#16291E] ring-1 ring-inset ring-[#F4A300]/30 text-[#FFFDF9]/95 hover:translate-x-1',
    inactiveCount: 'bg-black/25 text-[#E9DFD0]',
    inactiveMarker: 'text-[#F4A300]/75',
    labelClass: 'text-[11px] tracking-wide truncate max-w-[148px]',
  },
  top: {
    container: 'flex flex-wrap items-end gap-1.5 px-1',
    tabBase: 'min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-t-xl rounded-b-none border-t border-x text-xs font-body font-bold transition-transform duration-150',
    coverTab: 'bg-[#203B2C] hover:bg-[#294A37] text-[#FFFDF9] border-[#16291E] ring-1 ring-inset ring-[#F4A300]/40 hover:-translate-y-0.5',
    activeTab: 'bg-[#E94B18] border-[#C8451F] text-[#FFFDF9] -translate-y-0.5 shadow-sm',
    inactiveTab: 'bg-[#F8F3E9] hover:bg-[#F4ECE0] border-[#EAE0D1] text-[#4A382A]',
    inactiveCount: 'bg-[#E9DFD0] text-[#746A60]',
    inactiveMarker: 'text-[#203B2C]/55',
    labelClass: 'whitespace-nowrap',
  },
};

/**
 * Shared parameterized tab list renderer for strip, desktop rail, and top bookmark bar layouts.
 */
function BookmarkTabList({
  mode,
  categories,
  items,
  activeCategory,
  onSelectCategory,
  onBackToCover,
  showAllTab,
  resolvedAllCount,
  isAllActive,
  visibilityClass = '',
}) {
  const styles = LAYOUT_STYLES[mode];
  const isVertical = mode === 'rail';

  return (
    <div
      role="tablist"
      aria-label={isVertical ? 'Menu book chapter bookmarks' : 'Menu book categories'}
      aria-orientation={isVertical ? 'vertical' : 'horizontal'}
      className={`${styles.container} ${visibilityClass}`}
    >
      {onBackToCover && (
        <button
          type="button"
          onClick={onBackToCover}
          className={`${styles.tabBase} ${styles.coverTab}`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <BookOpen className="w-3.5 h-3.5 text-[#F4A300] shrink-0" />
            <span className={styles.labelClass}>Cover</span>
          </span>
        </button>
      )}

      {showAllTab && (
        <button
          type="button"
          role="tab"
          aria-selected={isAllActive}
          onClick={() => onSelectCategory?.('')}
          className={`${styles.tabBase} ${isAllActive ? styles.activeTab : styles.inactiveTab}`}
        >
          <span className={styles.labelClass}>{isVertical ? 'All Items' : 'All'}</span>
          {resolvedAllCount !== null && (
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums shrink-0 ${
                isAllActive ? 'bg-white/20 text-white' : styles.inactiveCount
              }`}
            >
              {resolvedAllCount}
            </span>
          )}
        </button>
      )}

      {categories.map((cat) => {
        const isActive = matchesActiveCategory(cat, activeCategory);
        const count = resolveCategoryCount(cat, items);

        return (
          <button
            key={cat.id || cat.name}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory?.(cat.name)}
            className={`${styles.tabBase} ${isActive ? styles.activeTab : styles.inactiveTab}`}
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Bookmark
                className={`w-3 h-3 shrink-0 ${
                  isActive ? 'text-[#F4A300] fill-[#F4A300]' : styles.inactiveMarker
                }`}
              />
              <span className={styles.labelClass}>{cat.name}</span>
            </span>

            {count !== null && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums shrink-0 ${
                  isActive ? 'bg-white/20 text-white' : styles.inactiveCount
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Tactile ribbon bookmark category tabs for the Tea Bhatti Menu Book.
 * Supports horizontal scrollable strips (mobile/top) and protruding right-edge bookmark ribbons (desktop).
 *
 * @param {Object} props
 * @param {Array<{ id: string, name: string, count?: number, itemCount?: number, _count?: { menuItems?: number } }>} [props.categories=[]]
 * @param {Array<Object>} [props.items] - Optional catalog array for live in-memory counts when not precomputed.
 * @param {string} [props.activeCategory=''] - Active category name or id.
 * @param {(categoryName: string) => void} props.onSelectCategory - Called with the chosen category name (or '' for All).
 * @param {() => void} [props.onBackToCover] - Optional callback to return to the front cover.
 * @param {'auto' | 'strip' | 'rail'} [props.variant='auto'] - Presentation mode.
 * @param {boolean} [props.showAllTab=false] - Whether to render an optional "All" tab.
 * @param {number} [props.allCount] - Optional count badge for the "All" tab.
 * @param {string} [props.className=''] - Optional extra wrapper classes.
 */
export default function BookCategoryTabs({
  categories = [],
  items,
  activeCategory = '',
  onSelectCategory,
  onBackToCover,
  variant = 'auto',
  showAllTab = false,
  allCount,
  className = '',
}) {
  const resolvedAllCount = typeof allCount === 'number'
    ? allCount
    : (Array.isArray(items) ? items.length : null);

  const isAllActive = showAllTab && (!activeCategory || String(activeCategory).toLowerCase() === 'all');

  const sharedProps = {
    categories,
    items,
    activeCategory,
    onSelectCategory,
    onBackToCover,
    showAllTab,
    resolvedAllCount,
    isAllActive,
  };

  if (variant === 'strip' || variant === 'rail') {
    return (
      <nav aria-label="Menu book categories" className={className}>
        <BookmarkTabList mode={variant} {...sharedProps} />
      </nav>
    );
  }

  return (
    <nav aria-label="Menu book categories" className={className}>
      <BookmarkTabList mode="strip" visibilityClass="md:hidden" {...sharedProps} />
      <BookmarkTabList mode="top" visibilityClass="hidden md:flex" {...sharedProps} />
    </nav>
  );
}
