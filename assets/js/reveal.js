const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const STAGGER = 70;
const MAX_STAGGER = 4;

let observer = null;

function show(el) {
  el.setAttribute('data-revealed', '');
  el.style.removeProperty('--reveal-delay');
}

function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries, io) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute('data-revealed', '');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }
  );
  return observer;
}

/* reveals a set of elements, staggering the first few so a card grid does not
   arrive all at once. safe to call again for nodes added later. */
export function reveal(nodes) {
  const items = Array.from(nodes);
  if (!items.length) return;

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach(show);
    return;
  }

  items.forEach((el, index) => {
    if (el.hasAttribute('data-revealed')) return;
    el.style.setProperty('--reveal-delay', `${Math.min(index, MAX_STAGGER) * STAGGER}ms`);
    getObserver().observe(el);
  });
}

export function initReveal() {
  reveal(document.querySelectorAll('[data-reveal]'));

  // if the preference flips mid-session, stop hiding anything
  reduceMotion.addEventListener('change', (event) => {
    if (!event.matches) return;
    if (observer) observer.disconnect();
    document.querySelectorAll('[data-reveal]').forEach(show);
  });
}
