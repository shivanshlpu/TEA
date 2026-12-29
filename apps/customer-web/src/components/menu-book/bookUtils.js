export const CATEGORY_ICON_ASSETS = [
  { test: (name) => name.includes('chai'), asset: '/assets/chai.png' },
  { test: (name) => /burg+er/i.test(name), asset: '/assets/burger.png' },
  { test: (name) => name.includes('vada'), asset: '/assets/vada-pav.png' },
  { test: (name) => name.includes('sandwich'), asset: '/assets/sandwich.png' },
  { test: (name) => name.includes('maggi'), asset: '/assets/maggie.png' },
  { test: (name) => /pizz+a/i.test(name), asset: '/assets/pizza.png' },
  { test: (name) => /pa+sta/i.test(name), asset: '/assets/pasta.png' },
  { test: (name) => name.includes('fries') || name.includes('french'), asset: '/assets/fries.png' },
  { test: (name) => name.includes('combo'), asset: '/assets/combo.png' },
];

/**
 * Resolves a verified local category illustration asset for a real DB category name.
 */
export function getCategoryIconAsset(categoryName = '') {
  const lower = String(categoryName || '').toLowerCase();
  if (!lower) return null;
  const found = CATEGORY_ICON_ASSETS.find((entry) => entry.test(lower));
  return found ? found.asset : null;
}

/**
 * Extracts a category's display name from either a string or an object record.
 */
export function getCategoryName(category) {
  if (typeof category === 'string') return category;
  return category?.name || '';
}

/**
 * Matches a MenuItem against a Category object across id, categoryId, nested category, or string category.
 */
export function itemBelongsToCategory(item, category) {
  if (!category) return true;
  if (category.id && item?.categoryId && item.categoryId === category.id) return true;
  if (category.id && item?.category?.id && item.category.id === category.id) return true;
  const target = String(category.name || '').trim().toLowerCase();
  const itemCat = String(getCategoryName(item?.category)).trim().toLowerCase();
  return Boolean(target) && itemCat === target;
}

/**
 * Computes effective selling price after any DB discountPct.
 */
export function getDiscountedPrice(item) {
  const base = Number(item?.price || 0);
  const pct = Number(item?.discountPct || 0);
  return base * (1 - pct / 100);
}

/**
 * Evaluates live store open/closed status from businessConfig in Asia/Kolkata time.
 */
export function computeStoreStatus(businessConfig) {
  if (!businessConfig) return { isOpen: true };

  if (businessConfig.isAcceptingOrders === false) {
    return {
      isOpen: false,
      reason:
        businessConfig.closureReason ||
        'Unable to accept orders right now. Please check back later.',
      type: 'emergency',
    };
  }

  const nowIST = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
  );
  const days = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const currentDay = days[nowIST.getDay()];

  if (
    Array.isArray(businessConfig.closedDays) &&
    businessConfig.closedDays.includes(currentDay)
  ) {
    return {
      isOpen: false,
      reason: `Tea Bhatti is closed today (${currentDay}).`,
      type: 'closed_day',
    };
  }

  if (businessConfig.openingTime && businessConfig.closingTime) {
    const [openH, openM] = businessConfig.openingTime.split(':').map(Number);
    const [closeH, closeM] = businessConfig.closingTime.split(':').map(Number);
    const currentMinutes = nowIST.getHours() * 60 + nowIST.getMinutes();
    const openMinutes = openH * 60 + openM;
    const closeMinutes = closeH * 60 + closeM;

    const inHours =
      openMinutes <= closeMinutes
        ? currentMinutes >= openMinutes && currentMinutes <= closeMinutes
        : currentMinutes >= openMinutes || currentMinutes <= closeMinutes;

    if (!inHours) {
      return {
        isOpen: false,
        reason: `Tea Bhatti is currently closed. Today's hours: ${businessConfig.openingTime} to ${businessConfig.closingTime}.`,
        type: 'hours',
      };
    }
  }

  return { isOpen: true };
}
