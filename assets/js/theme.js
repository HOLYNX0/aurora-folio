const STORAGE_KEY = 'aurora-folio:theme';
const THEMES = ['dark', 'light'];
const root = document.documentElement;
const prefersLight = window.matchMedia('(prefers-color-scheme: light)');

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(value) ? value : null;
  } catch (err) {
    // private mode in some browsers throws on access rather than returning null
    return null;
  }
}

function writeStored(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (err) {
    // not fatal: the choice just will not survive a reload
  }
}

function systemTheme() {
  return prefersLight.matches ? 'light' : 'dark';
}

function currentTheme() {
  return THEMES.includes(root.dataset.theme) ? root.dataset.theme : systemTheme();
}

function syncToggle(button, theme) {
  const next = theme === 'dark' ? 'light' : 'dark';
  button.setAttribute('aria-label', `Switch to ${next} theme`);
  button.title = `Switch to ${next} theme`;
}

function syncMetaColour() {
  const meta = document.querySelector('[data-theme-color]');
  if (!meta) return;
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
  if (bg) meta.setAttribute('content', bg);
}

function apply(theme, button) {
  root.dataset.theme = theme;
  if (button) syncToggle(button, theme);
  syncMetaColour();
  document.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
}

export function initTheme() {
  const button = document.querySelector('[data-theme-toggle]');
  apply(readStored() || currentTheme(), button);

  if (button) {
    button.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      writeStored(next);
      apply(next, button);
    });
  }

  // an explicit choice wins; without one we keep following the os
  prefersLight.addEventListener('change', () => {
    if (!readStored()) apply(systemTheme(), button);
  });

  // keep two open tabs in agreement
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    apply(readStored() || systemTheme(), button);
  });
}
