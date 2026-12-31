/**
 * Responsive parabolic fly-to-cart animation across Desktop, Tablet, and Mobile.
 * Automatically targets the currently visible Cart control:
 * - Tablet & Desktop (>= md): top header Cart circle (`[data-testid="header-cart-button"]`)
 * - Mobile (< md): bottom navigation Cart tab (`[data-testid="mobile-tab-cart"]`)
 * Respects `prefers-reduced-motion` and falls back to a tactile cart bounce.
 */

export const BASKET_TARGET_SELECTORS = [
  '[data-testid="header-cart-button"]',
  '[data-testid="mobile-tab-cart"]',
];

function isElementVisible(el) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return false;
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
      return false;
    }
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

export function findVisibleBasketButton() {
  if (typeof document === 'undefined') return null;
  for (const selector of BASKET_TARGET_SELECTORS) {
    const candidates = document.querySelectorAll(selector);
    for (const el of candidates) {
      if (isElementVisible(el)) return el;
    }
  }
  return null;
}

function resolvePulseElement(basket) {
  if (!basket) return null;
  const mobileIcon = basket.querySelector?.('[data-testid="mobile-tab-cart-icon"]');
  if (mobileIcon && isElementVisible(mobileIcon)) return mobileIcon;
  return basket;
}

function resolveTargetRect(basket) {
  const pulseEl = resolvePulseElement(basket);
  return (pulseEl || basket).getBoundingClientRect();
}

function resolveStartRect(sourceEl) {
  if (!sourceEl || typeof sourceEl.getBoundingClientRect !== 'function') return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const topSafe = vw < 768 ? 52 : 68;
  const bottomSafe = vw < 768 ? vh - 64 : vh - 12;

  // Prefer the visible product photo inside the clicked card or product detail stage
  const container = sourceEl.closest(
    'article, [data-testid="product-card-shop"], [data-testid="product-card-catalog"], [data-testid="product-detail-shop"]'
  );
  if (container) {
    const img = container.querySelector('.product-studio-stage img, img');
    if (img) {
      const imgRect = img.getBoundingClientRect();
      if (
        imgRect.width > 16 &&
        imgRect.height > 16 &&
        imgRect.top >= topSafe - 24 &&
        imgRect.bottom <= bottomSafe + 24
      ) {
        return imgRect;
      }
    }
  }

  const btnRect = sourceEl.getBoundingClientRect();
  if (btnRect.width > 0 && btnRect.height > 0) return btnRect;
  return null;
}

/**
 * Pure Bezier trajectory calculator for Desktop, Tablet, and Mobile fly-to-cart motion.
 * Exported for deterministic unit testing.
 */
export function computeFlyTrajectory({
  startRect,
  endRect,
  viewportWidth = 1440,
  viewportHeight = 900,
}) {
  const vw = Math.max(320, Number(viewportWidth) || 1440);
  const vh = Math.max(400, Number(viewportHeight) || 900);
  const size = vw < 640 ? 48 : vw < 1024 ? 54 : 60;

  const startX = startRect.left + startRect.width / 2 - size / 2;
  const startY = startRect.top + startRect.height / 2 - size / 2;
  const endX = endRect.left + endRect.width / 2 - size / 2;
  const endY = endRect.top + endRect.height / 2 - size / 2;

  const dx = endX - startX;
  const dy = endY - startY;
  const direction = dy < 0 ? 'up' : 'down';

  // Build a natural parabolic control point:
  // - Flying up (Tablet/Desktop top header): smooth lift above midpoint
  // - Flying down (Mobile bottom cart tab): initial toss-up arc before diving into bottom cart
  const ctrlX = startX + dx * (direction === 'up' ? 0.48 : 0.56);
  let naturalCtrlY;
  if (direction === 'up') {
    const upwardDist = Math.abs(dy);
    const horizontalArc = Math.min(90, Math.max(42, Math.abs(dx) * 0.14));
    naturalCtrlY = upwardDist > 90 ? Math.min(startY, endY) - horizontalArc * 0.45 : Math.min(startY, endY) - horizontalArc;
  } else {
    const tossLift = Math.min(110, Math.max(56, Math.abs(dy) * 0.24));
    naturalCtrlY = startY - tossLift;
  }

  const ctrlY = Math.max(12, Math.min(vh - size - 12, naturalCtrlY));

  const steps = 8;
  const keyframes = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    const tx = Math.round((x - startX) * 100) / 100;
    const ty = Math.round((y - startY) * 100) / 100;

    // Gentle pop on launch, shrink gracefully as it enters the cart icon
    const scale =
      t <= 0.18
        ? 1 + 0.08 * (t / 0.18)
        : 1.08 - 0.84 * Math.pow((t - 0.18) / 0.82, 1.35);
    const rotate =
      direction === 'up'
        ? -10 * Math.sin(t * Math.PI) + 12 * t
        : 10 * Math.sin(t * Math.PI) - 8 * t;
    const opacity = t < 0.72 ? 1 : Math.max(0.18, 1 - ((t - 0.72) / 0.28) * 0.82);

    keyframes.push({
      transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`,
      opacity: Number(opacity.toFixed(3)),
      offset: Number(t.toFixed(3)),
    });
  }

  const duration = vw < 640 ? 640 : 680;
  return {
    size,
    startX,
    startY,
    endX,
    endY,
    ctrlX,
    ctrlY,
    direction,
    duration,
    pulseDelay: duration - 140,
    keyframes,
  };
}

export function pulseBasketButton(targetEl = null) {
  const basket = targetEl || findVisibleBasketButton();
  if (!basket) return;
  const pulseTarget = resolvePulseElement(basket);
  pulseTarget.classList.remove('planec-cart-basket-pop');
  // Force reflow so consecutive rapid clicks replay the bounce smoothly
  void pulseTarget.offsetWidth;
  pulseTarget.classList.add('planec-cart-basket-pop');
  window.setTimeout(() => {
    pulseTarget.classList.remove('planec-cart-basket-pop');
  }, 520);
}

export function flyProductToBasket({ sourceEl = null, imageUrl = '', label = '' } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  const basket = findVisibleBasketButton();
  if (!basket) return null;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const startRect = resolveStartRect(sourceEl);
  if (prefersReduced || !startRect) {
    pulseBasketButton(basket);
    return null;
  }

  const endRect = resolveTargetRect(basket);
  const trajectory = computeFlyTrajectory({
    startRect,
    endRect,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
  });

  const targetKind =
    basket.getAttribute('data-testid') === 'mobile-tab-cart' ? 'mobile-bottom' : 'header';

  const ghost = document.createElement('div');
  ghost.setAttribute('data-testid', 'fly-to-cart-ghost');
  ghost.setAttribute('data-fly-target', targetKind);
  ghost.setAttribute('data-fly-direction', trajectory.direction);
  ghost.setAttribute('aria-hidden', 'true');
  ghost.className = 'planec-fly-cart-ghost';
  ghost.style.left = `${trajectory.startX}px`;
  ghost.style.top = `${trajectory.startY}px`;
  ghost.style.width = `${trajectory.size}px`;
  ghost.style.height = `${trajectory.size}px`;

  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.className = 'w-full h-full object-contain p-1.5';
    ghost.appendChild(img);
  } else {
    const badge = document.createElement('span');
    badge.className = 'text-[10px] font-black font-mono text-[#0284c7] px-1 truncate max-w-full';
    badge.textContent = label ? String(label).slice(0, 6) : '+1';
    ghost.appendChild(badge);
  }

  document.body.appendChild(ghost);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    ghost.remove();
  };

  // Trigger basket catch bounce right as the flying thumbnail lands in the cart icon
  window.setTimeout(() => pulseBasketButton(basket), trajectory.pulseDelay);

  if (typeof ghost.animate === 'function') {
    const anim = ghost.animate(trajectory.keyframes, {
      duration: trajectory.duration,
      easing: 'cubic-bezier(0.22, 0.78, 0.28, 1)',
      fill: 'forwards',
    });
    anim.onfinish = cleanup;
    anim.oncancel = cleanup;
    window.setTimeout(cleanup, trajectory.duration + 160);
  } else {
    window.setTimeout(cleanup, 420);
  }

  return { targetKind, trajectory };
}
