import React, { useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Search, X, ChevronLeft, ChevronRight, BookOpen, Star } from 'lucide-react';
import {
  getCategoryIconAsset,
  getCategoryName,
  getDiscountedPrice,
} from './bookUtils.js';

/**
 * Pure Veg / Non-Veg dietary square indicator matching Tea Bhatti Menu.jsx.
 */
function VegMark({ isVeg = true }) {
  const veg = isVeg !== false;
  return (
    <span
      aria-label={veg ? 'Pure Veg' : 'Non Veg'}
      className={`w-3.5 h-3.5 border-[1.5px] rounded-[3px] flex items-center justify-center bg-[#FFFDF9] shrink-0 self-start mt-[3px] ${
        veg ? 'border-[#6A9955]' : 'border-[#D64550]'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          veg ? 'bg-[#6A9955]' : 'bg-[#D64550]'
        }`}
      />
    </span>
  );
}

/**
 * Delicate inline botanical corner sprig for printed parchment pages.
 */
function BotanicalSprigSVG() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="w-11 h-11 text-[#203B2C]/20 pointer-events-none"
    >
      <path
        d="M6 42C8 26 20 12 40 6"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M12 28C7 22 9 15 15 14C16 20 15 24 12 28Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path
        d="M23 15C21 9 26 5 32 7C30 12 27 14 23 15Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.16"
      />
    </svg>
  );
}

/**
 * Single authentic printed dish row on the left menu book page.
 */
function PrintedMenuRow({ item, isSelected, onSelect, prefersReducedMotion }) {
  const discountedPrice = getDiscountedPrice(item);
  const isAvailable = item.isAvailable !== false;
  const hasDiscount = Number(item.discountPct || 0) > 0;
  const isBestSeller = Number(item.rating || 0) >= 4.5;
  const hasRating = Number(item.rating || 0) > 0;
  const addOnCount = Array.isArray(item.addOns) ? item.addOns.length : 0;
  const description = typeof item.description === 'string' ? item.description.trim() : '';

  return (
    <motion.button
      type="button"
      onClick={() => onSelect?.(item)}
      aria-pressed={isSelected}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.992 }}
      className={`w-full text-left min-h-[48px] py-2.5 px-3 rounded-lg border-l-2 transition-transform duration-150 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E94B18]/45 ${
        isSelected
          ? 'bg-[#FDECD8]/65 border-[#E94B18] shadow-[inset_0_-1px_0_rgba(233,75,24,0.28)]'
          : 'border-transparent hover:bg-[#F8F3E9]/90 hover:border-[#E9DFD0]'
      } ${!isAvailable ? 'opacity-70' : ''}`}
    >
      {/* Top Printed Menu Line: Veg Dot + Unwrapped Title + Inline Dotted Leader + Price/Stock */}
      <div className="flex items-end gap-2 w-full">
        <VegMark isVeg={item.isVeg} />

        <div className="flex-1 min-w-0 overflow-hidden leading-snug">
          <span
            className={`font-heading font-semibold text-[14px] sm:text-[15px] leading-snug transition-colors ${
              !isAvailable
                ? 'text-[#746A60]'
                : isSelected
                ? 'text-[#203B2C] underline decoration-[#E94B18] decoration-2 underline-offset-4'
                : 'text-[#3A2618] group-hover:text-[#203B2C]'
            }`}
          >
            {item.name}
          </span><span
            aria-hidden="true"
            className="inline-block w-0 h-0 relative align-baseline"
          >
            <span className="absolute left-2 bottom-[2px] w-[999px] border-b-[1.5px] border-dotted border-[#746A60]/50 pointer-events-none" />
          </span>
        </div>

        <div className="shrink-0 self-end flex items-baseline gap-1.5 text-right leading-snug">
          {!isAvailable ? (
            <span className="text-[10px] font-body font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border border-[#D64550]/45 bg-[#D64550]/10 text-[#D64550]">
              Out of Stock
            </span>
          ) : (
            <>
              {hasDiscount && (
                <span className="text-[11px] font-body text-[#746A60] line-through tabular-nums">
                  ₹{Number(item.price || 0).toFixed(0)}
                </span>
              )}
              <span
                className={`font-heading font-bold text-sm sm:text-[15px] tabular-nums ${
                  isSelected ? 'text-[#E94B18]' : 'text-[#3A2618]'
                }`}
              >
                ₹{discountedPrice.toFixed(0)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Inline Editorial Ink Pills, Rating, Add-on Hint & Concise Description */}
      {(isBestSeller || hasDiscount || hasRating || addOnCount > 0 || description) && (
        <div className="pl-[22px] mt-1 flex flex-wrap items-center gap-1.5">
          {isBestSeller && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-body font-bold px-1.5 py-0.5 rounded border border-[#E94B18]/35 bg-[#E94B18]/10 text-[#C8451F]">
              Best Seller
            </span>
          )}

          {hasDiscount && (
            <span className="inline-flex items-center text-[10px] font-body font-bold px-1.5 py-0.5 rounded border border-[#F4A300]/55 bg-[#F4A300]/20 text-[#3A2618]">
              {item.discountPct}% OFF
            </span>
          )}

          {hasRating && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-body font-semibold text-[#203B2C] bg-[#6A9955]/10 px-1.5 py-0.5 rounded">
              <Star className="w-2.5 h-2.5 fill-[#F4A300] text-[#F4A300]" />
              {Number(item.rating).toFixed(1)}
            </span>
          )}

          {addOnCount > 0 && (
            <span className="text-[10px] font-body italic text-[#746A60]">
              +{addOnCount} add-on{addOnCount > 1 ? 's' : ''}
            </span>
          )}

          {description && (
            <p className="w-full text-[11px] font-body text-[#746A60] line-clamp-1 mt-0.5 leading-snug">
              {description}
            </p>
          )}
        </div>
      )}
    </motion.button>
  );
}

/**
 * Left page of the open Tea Bhatti Cafe Menu Book rendering authentic printed dish lines.
 *
 * @param {Object} props
 * @param {string} [props.categoryName] - Active chapter category name.
 * @param {string} [props.activeCategory] - Alias for categoryName.
 * @param {Array<Object>} [props.items=[]] - Real MenuItem records for this chapter/filter.
 * @param {string|number|null} [props.selectedItemId] - Currently highlighted dish id.
 * @param {Object} [props.selectedItem] - Optional selected dish object fallback.
 * @param {(item: Object) => void} props.onSelectItem - Triggered when a dish row is clicked/tapped.
 * @param {(item: Object) => void} [props.onSelectDish] - Optional alias for onSelectItem.
 * @param {string} [props.searchQuery] - Controlled in-book search string.
 * @param {(val: string) => void} [props.onSearchChange] - Controlled search setter.
 * @param {boolean} [props.showSearch=true] - Toggle to show/hide the in-book quick search bar.
 * @param {number} [props.pageNumber=1] - Printed page number for the footer folio.
 * @param {number} [props.totalPages] - Optional total pages count for the footer folio.
 * @param {number} [props.chapterIndex=1] - 1-based chapter index displayed in the header/footer.
 * @param {() => void} [props.onPrevPage] - Optional previous chapter/page action.
 * @param {() => void} [props.onNextPage] - Optional next chapter/page action.
 * @param {() => void} [props.onBackToCover] - Optional return-to-cover action.
 * @param {string} [props.className=''] - Optional extra container classes.
 */
export default function BookLeftMenuPage({
  categoryName,
  activeCategory,
  items = [],
  selectedItemId,
  selectedItem,
  onSelectItem,
  onSelectDish,
  searchQuery,
  onSearchChange,
  showSearch = true,
  isSearchMode = false,
  pageNumber = 1,
  totalPages,
  chapterIndex = 1,
  onPrevPage,
  onNextPage,
  onBackToCover,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const [internalSearch, setInternalSearch] = useState('');

  const isControlledSearch = searchQuery !== undefined;
  const effectiveSearch = isControlledSearch ? searchQuery : internalSearch;
  const displayCategory = categoryName || activeCategory || 'Chef’s Menu';
  const searchActive =
    Boolean(isSearchMode) ||
    displayCategory.toLowerCase() === 'all chapters' ||
    chapterIndex === null;
  const categoryAsset = getCategoryIconAsset(displayCategory);
  const activeId = selectedItemId ?? selectedItem?.id ?? null;
  const handleSelect = onSelectItem || onSelectDish;

  const handleQueryUpdate = (nextValue) => {
    if (!isControlledSearch) {
      setInternalSearch(nextValue);
    }
    onSearchChange?.(nextValue);
  };

  const filteredItems = useMemo(() => {
    const query = String(effectiveSearch || '').trim().toLowerCase();
    if (!query) return items;
    return items.filter((item) => {
      const name = String(item?.name || '').toLowerCase();
      const desc = String(item?.description || '').toLowerCase();
      const cat = String(getCategoryName(item?.category)).toLowerCase();
      return name.includes(query) || desc.includes(query) || cat.includes(query);
    });
  }, [items, effectiveSearch]);

  const paddedChapter = String(Math.max(1, Number(chapterIndex) || 1)).padStart(2, '0');
  const paddedPage = String(Math.max(1, Number(pageNumber) || 1)).padStart(2, '0');

  return (
    <section
      aria-label={`${displayCategory} printed menu page`}
      className={`relative flex flex-col md:min-h-[520px] book-paper-surface border border-[#E9DFD0] rounded-xl md:rounded-r-none md:rounded-l-xl overflow-hidden text-[#3A2618] ${className}`}
    >
      {/* Desktop Center Spine Gutter (right edge of left page) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-y-0 right-0 w-7 book-spine-gutter-left z-20"
      />
      {/* Mobile Left Spine Crease */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute inset-y-0 left-0 w-3 book-spine-gutter-right z-20"
      />

      {/* Subtle Top-Left Botanical Ink Sprig */}
      <div className="absolute top-1.5 left-1.5 pointer-events-none z-0">
        <BotanicalSprigSVG />
      </div>

      {/* Chapter Masthead & Optional Quick Search */}
      <header className="relative z-10 shrink-0 px-4 sm:px-6 md:pr-9 pt-5 pb-3.5 border-b border-[#E9DFD0]">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] sm:text-[11px] font-body font-bold uppercase tracking-[0.2em] text-[#746A60]">
              {searchActive ? 'Book Search' : `Chapter ${paddedChapter}`}
            </span>
            <span className="w-6 h-[1px] bg-[#CBBFB2]" aria-hidden="true" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#6A9955]/10 border border-[#6A9955]/30 text-[#203B2C] text-[10px] font-body font-bold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6A9955]" aria-hidden="true" />
            100% Pure Veg
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {categoryAsset && (
              <div
                key={categoryAsset}
                className="w-9 h-9 rounded-full bg-[#F8F3E9] border border-[#E9DFD0] overflow-hidden shrink-0 flex items-center justify-center shadow-2xs"
              >
                <img
                  src={categoryAsset}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => {
                    if (e.currentTarget.parentElement) {
                      e.currentTarget.parentElement.style.display = 'none';
                    }
                  }}
                />
              </div>
            )}
            <h2 className="font-heading font-black text-xl sm:text-2xl text-[#203B2C] tracking-tight leading-[1.12] truncate">
              {displayCategory}
            </h2>
          </div>

          <span className="font-heading italic text-xs text-[#746A60] shrink-0">
            {filteredItems.length} {filteredItems.length === 1 ? 'dish' : 'dishes'}
          </span>
        </div>

        {showSearch && (
          <div className="relative mt-3">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#746A60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={effectiveSearch}
              onChange={(e) => handleQueryUpdate(e.target.value)}
              placeholder={`Search in ${displayCategory}...`}
              aria-label={`Search dishes in ${displayCategory}`}
              className="w-full min-h-[44px] md:min-h-[38px] bg-[#FFFDF9] border border-[#E9DFD0] rounded-xl pl-9 pr-11 text-base md:text-xs font-body text-[#3A2618] placeholder:text-[#746A60]/70 focus:outline-none focus:ring-2 focus:ring-[#E94B18]/20 focus:border-[#E94B18] transition-colors"
            />
            {effectiveSearch && (
              <button
                type="button"
                onClick={() => handleQueryUpdate('')}
                aria-label="Clear book search"
                className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] md:min-h-[34px] md:min-w-[34px] flex items-center justify-center rounded-lg text-[#746A60] hover:text-[#E94B18] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* Printed Dish Lines Body — fills full spread height flush to footer on desktop */}
      <div className="relative z-10 flex-1 min-h-0">
        <div className="md:absolute md:inset-0 md:overflow-y-auto px-3 sm:px-5 md:pr-9 py-3 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <p className="font-heading italic text-base text-[#3A2618] mb-1">
                No printed entries found
              </p>
              <p className="text-xs font-body text-[#746A60] mb-3">
                {effectiveSearch
                  ? searchActive
                    ? `Nothing matched "${effectiveSearch}" across the menu book.`
                    : `Nothing matched "${effectiveSearch}" in this chapter.`
                  : 'No items are listed under this chapter yet.'}
              </p>
              {effectiveSearch && (
                <button
                  type="button"
                  onClick={() => handleQueryUpdate('')}
                  className="min-h-[44px] md:min-h-[36px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F3E9] hover:bg-[#FDECD8] border border-[#E9DFD0] text-xs font-body font-bold text-[#E94B18] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear search</span>
                </button>
              )}
            </div>
          ) : (
            filteredItems.map((item) => (
              <PrintedMenuRow
                key={item.id}
                item={item}
                isSelected={activeId !== null && item.id === activeId}
                onSelect={handleSelect}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))
          )}
        </div>
      </div>

      {/* Realistic Printed Book Footer Folio */}
      <footer className="relative z-10 shrink-0 border-t border-[#E9DFD0] bg-[#F8F3E9]/70 px-4 sm:px-6 md:pr-9 py-2.5 flex items-center justify-between gap-2 text-[11px] font-body text-[#746A60]">
        <div className="flex items-center gap-2 min-w-0">
          {onBackToCover && (
            <button
              type="button"
              onClick={onBackToCover}
              className="min-h-[44px] md:min-h-[30px] inline-flex items-center gap-1.5 text-[#203B2C] hover:text-[#E94B18] font-semibold transition-colors shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Cover</span>
            </button>
          )}
          <span className={`truncate font-medium ${onBackToCover ? 'hidden sm:inline text-[#746A60]' : ''}`}>
            {onBackToCover ? '· ' : ''}
            {searchActive ? `Search · ${displayCategory}` : `Ch. ${paddedChapter} · ${displayCategory}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onPrevPage && (
            <button
              type="button"
              onClick={onPrevPage}
              aria-label="Previous chapter"
              className="min-h-[44px] min-w-[44px] md:min-h-[30px] md:min-w-[30px] flex items-center justify-center rounded-lg border border-[#E9DFD0] bg-[#FFFDF9] hover:border-[#E94B18] text-[#3A2618] hover:text-[#E94B18] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <span className="font-heading italic font-medium text-[#3A2618]/85 px-1.5 tabular-nums">
            Page {paddedPage}
            {totalPages ? ` / ${String(totalPages).padStart(2, '0')}` : ''}
          </span>

          {onNextPage && (
            <button
              type="button"
              onClick={onNextPage}
              aria-label="Next chapter"
              className="min-h-[44px] min-w-[44px] md:min-h-[30px] md:min-w-[30px] flex items-center justify-center rounded-lg border border-[#E9DFD0] bg-[#FFFDF9] hover:border-[#E94B18] text-[#3A2618] hover:text-[#E94B18] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}
