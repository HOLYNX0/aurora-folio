import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initReveal } from './reveal.js';
import { initProjects } from './projects.js';
import { initAurora } from './aurora.js';

// tells the inline head script that the modules made it, so it leaves the
// reveal gate alone
document.documentElement.dataset.booted = '';

initTheme();
initNav();
initReveal();
initAurora(document.querySelector('#aurora-canvas'));
initProjects();

const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());
