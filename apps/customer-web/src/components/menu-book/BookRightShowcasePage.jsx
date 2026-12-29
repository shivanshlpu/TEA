import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Star,
  Plus,
  Minus,
  ShoppingCart,
  Check,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import LazyImage from '../LazyImage.jsx';
import { getCategoryName, getDiscountedPrice } from './bookUtils.js';

/**
 * Pure Veg / Non-Veg dietary square indicator matching Tea Bhatti Cafe standards.
 */
function VegMark({ isVeg = true }) {
  const veg = isVeg !== false;
  return (
    <span
      aria-label={veg ? 'Pure Veg' : 'Non Veg'}
      title={veg ? '100% Pure Veg' : 'Non Veg'}
      className={`w-4 h-4 border-[1.5px] rounded-[3px] flex items-center justify-center bg-[#FFFDF9] shrink-0 shadow-sm ${
        veg ? 'border-[#6A9955]' : 'border-[#D64550]'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          veg ? 'bg-[#6A9955]' : 'bg-[#D64550]'
        }`}
      />
    </span>
  );
}

/**
 * Delicate inline botanical sprig matching BookLeftMenuPage for visual spread symmetry.
 */
function BotanicalSprigSVG() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="w-11 h-11 text-[#203B2C]/20 -scale-x-100 pointer-events-none"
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
 * Tactile warm-brass paper-clip & corner pin flourish anchored to the floating tasting card.
 */
function BrassPaperClipSVG() {
  return (
    <svg
      viewBox="0 0 36 52"
      fill="none"
      aria-hidden="true"
      className="w-7 h-10 text-[#C88A16] drop-shadow-[0_3px_4px_rgba(58,38,24,0.22)] pointer-events-none"
    >
      <path
        d="M11 16V34C11 39.5228 15.4772 44 21 44C26.5228 44 31 39.5228 31 34V12C31 7.58172 27.4183 4 23 4C18.5817 4 15 7.58172 15 12V31C15 33.7614 17.2386 36 20 36C22.7614 36 25 33.7614 25 31V14"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.2 17V34C12.2 38.8 16.1 42.8 21 42.8"
        stroke="#FFFDF9"
        strokeOpacity="0.55"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Keyed inner card body so quantity, add-ons, and confirmation reset cleanly on dish change.
 */
function ShowcaseTastingCard({
  item,
  onAdd,
  storeStatus,
  prefersReducedMotion,
}) {
  const [qty, setQty] = useState(1);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef(null);

  useEffect(() => {
    setQty(1);
    setSelectedAddOns([]);
    setJustAdded(false);
    if (addedTimerRef.current) {
      clearTimeout(addedTimerRef.current);
      addedTimerRef.current = null;
    }
  }, [item?.id]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const isAvailable = item.isAvailable !== false;
  const basePrice = Number(item.price || 0);
  const discountPct = Number(item.discountPct || 0);
  const hasDiscount = discountPct > 0;
  const discountedPrice = getDiscountedPrice(item);
  const ratingValue = Number(item.rating || 0);
  const hasRating = ratingValue > 0;
  const isBestSeller = ratingValue >= 4.5 && isAvailable;
  const categoryLabel = getCategoryName(item.category);
  const description =
    typeof item.description === 'string' ? item.description.trim() : '';
  const addOns = Array.isArray(item.addOns) ? item.addOns : [];

  const addOnTotal = selectedAddOns.reduce(
    (sum, a) => sum + Number(a.price || 0),
    0
  );
  const lineTotal = (discountedPrice + addOnTotal) * qty;

  const toggleAddOn = (addOn) => {
    if (!isAvailable) return;
    setSelectedAddOns((prev) =>
      prev.some((a) => a.name === addOn.name)
        ? prev.filter((a) => a.name !== addOn.name)
        : [...prev, { name: addOn.name, price: Number(addOn.price || 0) }]
    );
  };

  const handleAddToOrder = () => {
    if (!isAvailable) return;
    onAdd?.(item, qty, selectedAddOns);
    setJustAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => {
      setJustAdded(false);
      setQty(1);
      setSelectedAddOns([]);
    }, 900);
  };

  return (
    <div className="relative bg-[#FFFDF9] rounded-2xl border border-[#E9DFD0] shadow-[0_18px_40px_rgba(32,59,44,0.14)] p-3.5 sm:p-4">
      {/* Paper-clip & Corner Pin Flourishes */}
      <div
        aria-hidden="true"
        className="absolute -top-4 right-5 z-20 rotate-6"
      >
        <BrassPaperClipSVG />
      </div>
      <div
        aria-hidden="true"
        className="absolute -top-2 left-5 z-20 flex items-center gap-1 pointer-events-none"
      >
        <span className="w-8 h-3.5 rounded-sm bg-[#F4A300]/30 border border-[#DFC99D]/70 -rotate-6 shadow-sm backdrop-blur-[1px]" />
      </div>

      {/* Polaroid / Editorial Dish Frame */}
      <div className="bg-[#FDFBF7] border border-[#E9DFD0] rounded-xl p-2 pb-2.5 shadow-[0_4px_14px_rgba(58,38,24,0.06)]">
        <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#F8F3E9]">
          <LazyImage
            key={item.imageUrl || item.id}
            src={item.imageUrl}
            alt={item.name}
            className={`w-full h-full ${!isAvailable ? 'opacity-55 grayscale' : ''}`}
          />

          {/* Top-Left DB Status Badges (with right clearance from Veg pill) */}
          <div className="absolute top-2.5 left-2.5 right-24 flex flex-wrap gap-1.5 z-10">
            {!isAvailable ? (
              <span className="px-2.5 py-0.5 rounded-full bg-[#D64550]/95 text-white text-[10px] font-body font-bold uppercase tracking-wider shadow-sm">
                Out of Stock
              </span>
            ) : (
              <>
                {hasDiscount && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F4A300] text-[#3A2618] text-[10px] font-body font-bold uppercase tracking-wide shadow-sm">
                    {discountPct}% OFF
                  </span>
                )}
                {isBestSeller && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E94B18] text-white text-[10px] font-body font-bold tracking-wide shadow-sm">
                    ★ Best Seller
                  </span>
                )}
              </>
            )}
          </div>

          {/* Top-Right Veg Indicator Pill */}
          <div className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#FFFDF9]/95 backdrop-blur-sm border border-[#E9DFD0] shadow-sm">
            <VegMark isVeg={item.isVeg} />
            <span className="text-[10px] font-body font-bold text-[#203B2C]">
              {item.isVeg !== false ? 'Veg' : 'Non-Veg'}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#3A2618]/20 to-transparent"
          />
        </div>

        {/* Polaroid Mat Caption Strip: DB Category & Rating */}
        {(categoryLabel || hasRating) && (
          <div className="mt-2 px-1 flex items-center justify-between gap-2">
            {categoryLabel ? (
              <span className="text-[10px] font-body font-bold uppercase tracking-[0.18em] text-[#746A60] truncate">
                {categoryLabel}
              </span>
            ) : (
              <span />
            )}

            {hasRating && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6A9955]/10 border border-[#6A9955]/25 text-[11px] font-body font-bold text-[#203B2C] shrink-0">
                <Star className="w-3 h-3 fill-[#F4A300] text-[#F4A300]" />
                <span>{ratingValue.toFixed(1)}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Dish Name & Pricing Header */}
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-heading font-black text-lg sm:text-[21px] text-[#203B2C] leading-[1.18] tracking-tight">
            {item.name}
          </h3>
        </div>

        <div className="shrink-0 text-right">
          <div className="flex items-baseline justify-end gap-1.5">
            {hasDiscount && (
              <span className="text-xs font-body text-[#746A60] line-through tabular-nums">
                ₹{basePrice.toFixed(0)}
              </span>
            )}
            <span
              className={`font-heading font-black text-xl sm:text-2xl tabular-nums leading-none ${
                isAvailable ? 'text-[#E94B18]' : 'text-[#746A60]'
              }`}
            >
              ₹{discountedPrice.toFixed(0)}
            </span>
          </div>
          {hasDiscount && (
            <span className="inline-block mt-0.5 text-[10px] font-body font-semibold text-[#6A9955]">
              Save ₹{(basePrice - discountedPrice).toFixed(0)}
            </span>
          )}
        </div>
      </div>

      {/* Kitchen Notes — Strictly DB description, only rendered when non-empty */}
      {description && (
        <div className="mt-3 rounded-xl bg-[#F8F3E9]/85 border border-[#E9DFD0] px-3.5 py-2.5">
          <p className="text-[10px] font-body font-bold uppercase tracking-[0.18em] text-[#746A60] mb-1">
            Kitchen Notes
          </p>
          <p className="text-xs sm:text-[13px] font-body text-[#3A2618]/90 leading-relaxed">
            {description}
          </p>
        </div>
      )}

      {/* Interactive DB Add-ons Checkboxes */}
      {addOns.length > 0 && (
        <div className="mt-3 rounded-xl bg-[#FDFBF7] border border-[#E9DFD0] p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] font-body font-bold uppercase tracking-[0.18em] text-[#746A60]">
              Customise Add-ons
            </span>
            {selectedAddOns.length > 0 && (
              <span className="text-[10px] font-body font-bold px-2 py-0.5 rounded-full bg-[#E94B18]/10 text-[#E94B18]">
                {selectedAddOns.length} selected (+₹{addOnTotal.toFixed(0)})
              </span>
            )}
          </div>

          <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
            {addOns.map((ao, idx) => {
              const checked = selectedAddOns.some((a) => a.name === ao.name);
              return (
                <label
                  key={`${ao.name}-${idx}`}
                  className={`flex items-center justify-between gap-2.5 min-h-[38px] px-2.5 py-1.5 rounded-lg border transition-colors ${
                    !isAvailable
                      ? 'opacity-50 cursor-not-allowed border-transparent'
                      : checked
                      ? 'bg-[#FDECD8]/55 border-[#E94B18]/35 cursor-pointer'
                      : 'bg-[#FFFDF9] border-[#E9DFD0]/70 hover:bg-[#F8F3E9] cursor-pointer'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!isAvailable}
                      onChange={() => toggleAddOn(ao)}
                      className="w-4 h-4 rounded border-[#D8CBB8] text-[#E94B18] focus:ring-[#E94B18]/30 accent-[#E94B18] shrink-0"
                    />
                    <span className="text-xs font-body font-medium text-[#3A2618] truncate">
                      {ao.name}
                    </span>
                  </span>
                  <span className="text-[11px] font-body font-bold text-[#746A60] tabular-nums shrink-0">
                    +₹{Number(ao.price || 0).toFixed(0)}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Store Paused Notice (if storeStatus.isOpen === false) */}
      {storeStatus && storeStatus.isOpen === false && (
        <div className="mt-3 rounded-xl bg-amber-50/90 border border-[#F4A300]/55 px-3 py-2 flex items-start gap-2 text-[11px] font-body text-[#3A2618]">
          <AlertCircle className="w-3.5 h-3.5 text-[#E94B18] shrink-0 mt-0.5" />
          <span className="leading-snug">
            {storeStatus.reason || 'Online ordering is temporarily paused.'}
          </span>
        </div>
      )}

      {/* Quantity Stepper & Add-to-Order CTA */}
      <div className="mt-4 pt-3 border-t border-[#E9DFD0]">
        {!isAvailable ? (
          <button
            type="button"
            disabled
            className="w-full min-h-[44px] rounded-xl bg-[#F8F3E9] border border-[#E9DFD0] text-[#746A60] text-xs sm:text-sm font-body font-bold cursor-not-allowed flex items-center justify-center gap-2"
          >
            Currently Out of Stock
          </button>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Quantity Stepper */}
            <div className="flex items-center bg-[#F8F3E9] border border-[#E9DFD0] rounded-xl px-0.5 sm:px-1 py-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="min-w-[32px] sm:min-w-[38px] min-h-[42px] sm:min-h-[40px] flex items-center justify-center rounded-lg text-[#3A2618] hover:bg-[#FFFDF9] disabled:opacity-40 transition-colors active:scale-95"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span
                aria-live="polite"
                className="w-5 sm:w-7 text-center font-heading font-bold text-sm text-[#203B2C] tabular-nums"
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="min-w-[32px] sm:min-w-[38px] min-h-[42px] sm:min-h-[40px] flex items-center justify-center rounded-lg text-[#3A2618] hover:bg-[#FFFDF9] transition-colors active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Add to Order Button */}
            <motion.button
              type="button"
              onClick={handleAddToOrder}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className={`flex-1 min-w-0 min-h-[44px] px-2.5 sm:px-4 py-2.5 rounded-xl font-body font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors duration-200 ${
                justAdded
                  ? 'bg-[#6A9955] text-white shadow-[0_6px_16px_rgba(106,153,85,0.28)]'
                  : 'bg-[#E94B18] hover:bg-[#C8451F] text-white shadow-[0_6px_16px_rgba(233,75,24,0.26)]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="hidden min-[375px]:inline">Added to Order!</span>
                  <span className="min-[375px]:hidden">Added!</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="hidden min-[375px]:inline">Add to Order</span>
                  <span className="min-[375px]:hidden">Add</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-black/15 text-[11px] tabular-nums shrink-0">
                    ₹{lineTotal.toFixed(0)}
                  </span>
                </>
              )}
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Right page of the open Tea Bhatti Cafe Menu Book displaying the selected dish
 * inside a floating polaroid tasting frame with flying pop-up spring choreography.
 *
 * @param {Object} props
 * @param {Object|null} [props.selectedItem] - Currently selected real MenuItem record.
 * @param {Object|null} [props.item] - Alias for selectedItem.
 * @param {string} [props.activeCategory=''] - Active chapter name (used to drive showcase transitions).
 * @param {string} [props.categoryName] - Alias for activeCategory.
 * @param {(item: Object, qty: number, addOns: Array<{name: string, price: number}>) => void} [props.onAddToOrder]
 * @param {(item: Object, qty: number, addOns: Array<{name: string, price: number}>) => void} [props.onAdd] - Alias for onAddToOrder.
 * @param {(item: Object, qty: number, addOns: Array<{name: string, price: number}>) => void} [props.onAddToCart] - Alias for onAddToOrder.
 * @param {() => void} [props.onBackToList] - Mobile (<768px) callback to return to the left menu list.
 * @param {{ isOpen: boolean, reason?: string }} [props.storeStatus] - Store availability banner state.
 * @param {number} [props.pageNumber=2] - Printed page number for the right folio.
 * @param {number} [props.totalPages] - Optional total page count for the folio.
 * @param {() => void} [props.onPrevPage] - Optional previous chapter callback.
 * @param {() => void} [props.onNextPage] - Optional next chapter callback.
 * @param {number|string} [props.animationNonce] - Optional trigger token to replay pop-up entrance on mobile revisit.
 * @param {string} [props.emptyTitle] - Optional heading when no dish is selected.
 * @param {string} [props.emptySubtitle] - Optional body text when no dish is selected.
 * @param {string} [props.className=''] - Optional extra classes.
 */
export default function BookRightShowcasePage({
  selectedItem,
  item,
  activeCategory,
  categoryName,
  onAddToOrder,
  onAdd,
  onAddToCart,
  onBackToList,
  storeStatus,
  pageNumber = 2,
  totalPages,
  onPrevPage,
  onNextPage,
  animationNonce,
  popDelay = 0,
  emptyTitle,
  emptySubtitle,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const activeItem = selectedItem ?? item ?? null;
  const activeChapter = activeCategory ?? categoryName ?? '';
  const handleAdd = onAddToOrder || onAddToCart || onAdd;

  const paddedPage = String(Math.max(1, Number(pageNumber) || 2)).padStart(2, '0');

  const cardMotionKey = activeItem
    ? `${activeChapter || 'all'}::${activeItem.id}${
        animationNonce !== undefined ? `::${animationNonce}` : ''
      }`
    : `empty::${activeChapter || 'all'}`;

  const motionVariants = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0, transition: { duration: 0.1 } },
        transition: { duration: 0.14 },
      }
    : {
        initial: {
          opacity: 0,
          x: -54,
          y: 24,
          scale: 0.78,
          rotateY: -34,
          rotateX: 8,
          rotate: -4,
        },
        animate: {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotateY: 0,
          rotateX: 0,
          rotate: 0,
        },
        exit: {
          opacity: 0,
          x: 26,
          y: -12,
          scale: 0.9,
          rotateY: 16,
          rotate: 2.5,
          transition: { duration: 0.12, ease: 'easeIn' },
        },
        transition: {
          type: 'spring',
          stiffness: 290,
          damping: 22,
          mass: 0.85,
          delay: popDelay,
        },
      };

  return (
    <section
      aria-label="Selected dish tasting showcase"
      className={`relative flex flex-col justify-between book-paper-surface border border-[#E9DFD0] rounded-xl md:rounded-l-none md:rounded-r-xl text-[#3A2618] ${className}`}
    >
      {/* Desktop Center Spine Gutter (left edge of right page) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-7 book-spine-gutter-right z-20"
      />
      {/* Mobile Right Page Edge Crease */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute inset-y-0 left-0 w-3 rounded-l-xl book-spine-gutter-right z-20"
      />

      {/* Subtle Top-Right Botanical Ink Sprig (clipped cleanly to page corners) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden z-0"
      >
        <div className="absolute top-1.5 right-1.5">
          <BotanicalSprigSVG />
        </div>
      </div>

      {/* Mobile Back-to-Menu-List Bar (<768px) */}
      {onBackToList && (
        <div className="md:hidden relative z-10 rounded-t-xl px-4 pt-3.5 pb-2 border-b border-[#E9DFD0]/80 bg-[#F8F3E9]/65 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToList}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#FDECD8] border border-[#E9DFD0] text-xs font-body font-bold text-[#203B2C] hover:text-[#E94B18] transition-colors shadow-sm active:scale-[0.98]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Menu List</span>
          </button>

          {activeChapter && (
            <span className="text-[10px] font-body font-bold uppercase tracking-[0.16em] text-[#746A60] truncate">
              {activeChapter}
            </span>
          )}
        </div>
      )}

      {/* Subtle Editorial Tasting Header (Desktop) */}
      <div className="hidden md:flex relative z-10 px-6 md:pl-9 lg:pl-10 lg:pr-7 pt-5 pb-2 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-body font-bold uppercase tracking-[0.2em] text-[#746A60]">
            Chef’s Tasting Frame
          </span>
          <span className="w-6 h-[1px] bg-[#CBBFB2]" aria-hidden="true" />
        </div>
        <span className="font-heading italic text-xs text-[#746A60]">
          Select from left page
        </span>
      </div>

      {/* Flying Pop-Up Dish Card Stage (3D spine-origin without overflow clipping) */}
      <div className="relative z-10 flex-1 px-4 sm:px-6 md:pl-9 md:pr-6 lg:pl-10 lg:pr-7 pt-7 pb-5 sm:py-6 flex flex-col justify-center book-perspective preserve-3d">
        <AnimatePresence mode="wait">
          {activeItem ? (
            <motion.div
              key={cardMotionKey}
              initial={motionVariants.initial}
              animate={motionVariants.animate}
              exit={motionVariants.exit}
              transition={motionVariants.transition}
              style={{ transformOrigin: 'left center' }}
              className="w-full max-w-[400px] mx-auto preserve-3d"
            >
              <ShowcaseTastingCard
                key={activeItem.id}
                item={activeItem}
                onAdd={handleAdd}
                storeStatus={storeStatus}
                prefersReducedMotion={prefersReducedMotion}
              />
            </motion.div>
          ) : (
            <motion.div
              key={cardMotionKey}
              initial={motionVariants.initial}
              animate={motionVariants.animate}
              exit={motionVariants.exit}
              transition={motionVariants.transition}
              style={{ transformOrigin: 'left center' }}
              className="w-full max-w-[400px] mx-auto rounded-2xl border border-dashed border-[#DFD2BE] bg-[#F8F3E9]/70 px-6 py-12 text-center"
            >
              <p className="font-heading font-bold text-lg text-[#203B2C] mb-1">
                {emptyTitle || 'Pick a dish from the menu page'}
              </p>
              <p className="text-xs font-body text-[#746A60] max-w-[260px] mx-auto leading-relaxed">
                {emptySubtitle ||
                  'Tap any item on the printed menu list to view its tasting card, kitchen notes, and add-ons.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right Page Printed Folio Footer */}
      <footer className="relative z-10 rounded-b-xl md:rounded-bl-none md:rounded-br-xl border-t border-[#E9DFD0] bg-[#F8F3E9]/70 px-4 sm:px-6 md:pl-9 md:pr-6 py-2.5 flex items-center justify-between gap-2 text-[11px] font-body text-[#746A60]">
        <span className="truncate font-medium">
          {getCategoryName(activeItem?.category) || activeChapter || 'Tea Bhatti Cafe'}
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          {onPrevPage && (
            <button
              type="button"
              onClick={onPrevPage}
              aria-label="Previous chapter"
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#E9DFD0] bg-[#FFFDF9] hover:border-[#E94B18] text-[#3A2618] hover:text-[#E94B18] transition-colors"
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
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#E9DFD0] bg-[#FFFDF9] hover:border-[#E94B18] text-[#3A2618] hover:text-[#E94B18] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}
