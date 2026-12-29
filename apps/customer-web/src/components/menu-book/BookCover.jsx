import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, ArrowRight, AlertCircle } from 'lucide-react';

const COVER_MEDALLIONS = [
  { id: 'burger', label: 'Burger', src: '/assets/burger.png' },
  { id: 'pizza', label: 'Pizza', src: '/assets/pizza.png' },
  { id: 'sandwich', label: 'Sandwich', src: '/assets/sandwich.png' },
  { id: 'maggie', label: 'Maggie', src: '/assets/maggie.png' },
];

/**
 * Delicate inline botanical corner ornament rendered strictly as crisp vector SVG.
 */
function BotanicalCornerSVG({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M6 56C6 30 22 10 54 6"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M12 40C4 34 4 24 12 20C16 26 16 34 12 40Z"
        stroke="currentColor"
        strokeWidth="1.15"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M24 23C18 14 23 6 32 7C33 14 30 20 24 23Z"
        stroke="currentColor"
        strokeWidth="1.15"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M36 13C40 6 48 5 52 10C47 15 41 16 36 13Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="14" cy="14" r="1.5" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

/**
 * Symmetrical botanical divider rule for the hardcover title block.
 */
function BotanicalDividerSVG() {
  return (
    <div className="flex items-center justify-center gap-3 my-3.5 w-full max-w-[240px]" aria-hidden="true">
      <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#F4A300]/60" />
      <svg viewBox="0 0 36 18" className="w-8 h-4 text-[#F4A300]/85 shrink-0" fill="none">
        <path
          d="M18 15C18 9 14 4 8 3C9 9 13 13 18 15Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M18 15C18 9 22 4 28 3C27 9 23 13 18 15Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M18 15V2"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="2" r="1.3" fill="currentColor" />
      </svg>
      <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#F4A300]/60" />
    </div>
  );
}

/**
 * Realistic closed hardcover book front for the Tea Bhatti Cafe Menu Book.
 *
 * @param {Object} props
 * @param {(categoryName?: string) => void} props.onOpenBook - Opens the menu book (optionally jumping to a category).
 * @param {Array<{ id: string, name: string }>} [props.categories=[]] - Real DB categories for optional quick chapter jumps.
 * @param {(categoryName: string) => void} [props.onSelectCategory] - Optional callback when jumping straight to a chapter.
 * @param {{ isOpen: boolean, reason?: string }} [props.storeStatus] - Store availability banner state from Menu.jsx.
 * @param {string} [props.className=''] - Optional extra wrapper classes.
 */
export default function BookCover({
  onOpenBook,
  categories = [],
  onSelectCategory,
  storeStatus,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();

  const handleOpen = (categoryName) => {
    if (categoryName && onSelectCategory) {
      onSelectCategory(categoryName);
    }
    onOpenBook?.(categoryName);
  };

  return (
    <div className={`w-full max-w-[460px] sm:max-w-[500px] mx-auto px-3 sm:px-4 py-2 book-perspective ${className}`}>
      <motion.div
        onClick={() => handleOpen()}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, rotateY: -4 }}
        animate={{ opacity: 1, y: 0, rotateY: 0 }}
        whileHover={prefersReducedMotion ? undefined : { y: -3, rotateY: -1.5 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative rounded-r-2xl rounded-l-md border border-[#16291E] book-cover-cloth book-page-stack-right preserve-3d cursor-pointer select-none text-[#FFFDF9]"
      >
        {/* Left Hardcover Spine Crease & Embossed Gold Ribs */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-7 sm:w-9 rounded-l-md bg-gradient-to-r from-[#122219] via-[#284936]/85 to-[#16291E] border-r border-[#102017] pointer-events-none flex flex-col justify-between py-10 px-1.5"
        >
          {[0, 1, 2, 3].map((rib) => (
            <span
              key={rib}
              className="block h-[2.5px] w-full rounded-full bg-gradient-to-r from-[#F4A300]/25 via-[#F4A300]/70 to-[#F4A300]/20 shadow-[0_1px_0_rgba(0,0,0,0.45)]"
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-7 sm:left-9 w-[2px] bg-[#F4A300]/20 pointer-events-none"
        />

        {/* Cover Face Inner Padding */}
        <div className="pl-9 sm:pl-12 pr-4 sm:pr-6 py-5 sm:py-7">
          {/* Stitched Inner Gold-Cream Frame */}
          <div className="relative rounded-xl border border-[#F4A300]/45 ring-1 ring-inset ring-[#E9DFD0]/15 px-4 py-6 sm:px-6 sm:py-7">
            <div
              aria-hidden="true"
              className="absolute inset-1.5 rounded-[9px] border border-dashed border-[#E9DFD0]/25 pointer-events-none"
            />

            {/* Inline SVG Botanical Leaf Corner Flourishes */}
            <BotanicalCornerSVG className="w-11 h-11 sm:w-12 sm:h-12 text-[#F4A300]/50 absolute top-2.5 left-2.5 pointer-events-none" />
            <BotanicalCornerSVG className="w-11 h-11 sm:w-12 sm:h-12 text-[#F4A300]/50 absolute top-2.5 right-2.5 -scale-x-100 pointer-events-none" />
            <BotanicalCornerSVG className="w-10 h-10 sm:w-11 sm:h-11 text-[#6A9955]/55 absolute bottom-2.5 left-2.5 -scale-y-100 pointer-events-none" />

            {/* Brand Identity Stack */}
            <div className="relative z-10 flex flex-col items-center text-center">
              {/* Navbar Crest Emblem Scaled Up */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-black rounded-2xl p-2 flex items-center justify-center overflow-hidden border border-[#F4A300]/75 shadow-[0_8px_24px_rgba(0,0,0,0.38)] mb-4">
                <img
                  src="/assets/logo.webp"
                  alt="Tea Bhatti Cafe"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/assets/logo.png';
                  }}
                />
              </div>

              {/* Eyebrow */}
              <div className="flex items-center justify-center gap-2.5">
                <span className="w-5 h-[1px] bg-[#F4A300]/55" aria-hidden="true" />
                <span className="text-[10px] sm:text-[11px] font-body font-bold uppercase tracking-[0.22em] text-[#E9DFD0]/85">
                  SHAHDOL KI APNI
                </span>
                <span className="w-5 h-[1px] bg-[#F4A300]/55" aria-hidden="true" />
              </div>

              {/* Title */}
              <h2 className="font-heading font-black text-3xl sm:text-[38px] text-[#FFFDF9] tracking-tight leading-[1.08] mt-1.5">
                Tea Bhatti Cafe
              </h2>

              <BotanicalDividerSVG />

              {/* Tagline */}
              <p className="font-heading italic text-sm sm:text-[15px] text-[#E9DFD0] leading-snug max-w-[290px]">
                Har Ghoont Me Sukoon,{' '}
                <span className="text-[#F4A300] not-italic font-semibold">
                  Har Bite Me Swaad
                </span>
              </p>

              {/* Pure Veg & Location Stamp */}
              <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/25 border border-[#E9DFD0]/20 text-[11px] font-body text-[#E9DFD0] text-left sm:text-center">
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 border-[1.5px] border-[#6A9955] rounded-[3px] flex items-center justify-center bg-[#FFFDF9] shrink-0"
                >
                  <span className="w-1.5 h-1.5 bg-[#6A9955] rounded-full" />
                </span>
                <span className="leading-tight">
                  100% Pure Veg · Freshly Prepared · Quick Pickup
                </span>
              </div>

              {/* Store Closed / Paused Notice */}
              {storeStatus && storeStatus.isOpen === false && (
                <div className="mt-3.5 w-full rounded-xl bg-[#FDFBF7]/95 border border-[#F4A300]/60 px-3 py-2 text-[11px] text-[#3A2618] font-body flex items-center justify-center gap-2 text-left shadow-xs">
                  <AlertCircle className="w-3.5 h-3.5 text-[#E94B18] shrink-0" />
                  <span className="leading-snug">
                    {storeStatus.reason || 'Online ordering is temporarily paused.'}
                  </span>
                </div>
              )}

              {/* Subtle Category Icon Medallions Preview */}
              <div className="mt-5 flex items-center justify-center gap-2.5 sm:gap-3" aria-label="Menu highlights preview">
                {COVER_MEDALLIONS.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col items-center gap-1"
                  >
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FDFBF7] border border-[#F4A300]/65 overflow-hidden shadow-[0_4px_10px_rgba(0,0,0,0.28)] flex items-center justify-center">
                      <img
                        src={item.src}
                        alt={item.label}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover rounded-full"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/assets/logo.webp';
                        }}
                      />
                    </div>
                    <span className="text-[9px] font-body font-semibold uppercase tracking-wider text-[#E9DFD0]/75">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Primary CTA Button (kept prominently above chapter chips for mobile fold) */}
              <div className="mt-5 pt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpen();
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 bg-[#E94B18] hover:bg-[#C8451F] text-white font-body font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-[0_6px_18px_rgba(233,75,24,0.38)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Tap to Open Menu Book</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>

              {/* Optional Dynamic Chapter Chips from Real DB Categories */}
              {Array.isArray(categories) && categories.length > 0 && (
                <div className="mt-4 w-full pb-1">
                  <p className="text-[10px] font-body font-bold uppercase tracking-[0.18em] text-[#E9DFD0]/65 mb-2">
                    Open Directly to a Chapter
                  </p>
                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 sm:flex-wrap sm:justify-center max-w-full">
                    {categories.map((cat) => (
                      <button
                        key={cat.id || cat.name}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpen(cat.name);
                        }}
                        className="min-h-[40px] sm:min-h-[32px] shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#E94B18] border border-[#E9DFD0]/25 hover:border-[#E94B18] text-[11px] font-body font-semibold text-[#FFFDF9] transition-transform duration-150 active:scale-[0.97]"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Inviting Bottom-Right Curled Page Corner Visual */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 w-14 h-14 sm:w-16 sm:h-16 rounded-br-2xl overflow-hidden"
        >
          {/* Underlying parchment sheet exposed beneath the lifted cover corner */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, #E9DFD0 0%, #FFFDF9 55%, #F8F3E9 100%)',
              clipPath: 'polygon(100% 0, 0 100%, 100% 100%)',
            }}
          />
          {/* Turned-back underside of the green cover corner */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(315deg, #DFD2BE 0%, #FFFDF9 60%, #F4ECE0 100%)',
              clipPath: 'polygon(100% 0, 0 100%, 14% 14%)',
              filter: 'drop-shadow(-2px -2px 4px rgba(22, 41, 30, 0.35))',
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}
