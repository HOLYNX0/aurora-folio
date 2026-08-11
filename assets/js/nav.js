const compact = window.matchMedia('(max-width: 46rem)');

function initMenu(header, toggle, list) {
  const links = list.querySelectorAll('a');

  function setOpen(open) {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setOpen(open);
    // the list sits before the button in the dom, so move focus manually
    if (open && links.length) links[0].focus();
  });

  links.forEach((link) => link.addEventListener('click', () => setOpen(false)));

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !header.classList.contains('is-open')) return;
    setOpen(false);
    toggle.focus();
  });

  document.addEventListener('click', (event) => {
    if (!header.classList.contains('is-open')) return;
    if (!header.contains(event.target)) setOpen(false);
  });

  compact.addEventListener('change', (event) => {
    if (!event.matches) setOpen(false);
  });
}

function initScrollSpy(links) {
  if (!('IntersectionObserver' in window)) return;

  const sections = new Map();
  links.forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('#') || href.length < 2) return;
    const section = document.getElementById(href.slice(1));
    if (section) sections.set(section, link);
  });
  if (!sections.size) return;

  const order = Array.from(sections.keys());
  const visible = new Set();

  function paint() {
    const current = order.find((section) => visible.has(section));
    sections.forEach((link, section) => {
      if (section === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  // a thin band across the middle of the viewport: whichever section crosses
  // it is the one being read
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      paint();
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach((_, section) => observer.observe(section));
}

function initScrolledState(header) {
  let ticking = false;

  function update() {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );

  update();
}

export function initNav() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const toggle = header.querySelector('[data-nav-toggle]');
  const list = header.querySelector('#nav-list');
  if (toggle && list) initMenu(header, toggle, list);

  initScrollSpy(header.querySelectorAll('.nav__link'));
  initScrolledState(header);
}
