import { reveal } from './reveal.js';

const SOURCE = 'data/projects.json';
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

// todo: a tag filter would be worth it past a dozen entries, but not before

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = String(text);
  return node;
}

function hexToTriple(hex) {
  if (typeof hex !== 'string' || !HEX.test(hex.trim())) return null;
  let value = hex.trim().slice(1);
  if (value.length === 3) value = value.replace(/./g, (c) => c + c);
  const n = parseInt(value, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

// the json is yours, but a stray javascript: url would still be your problem
function safeUrl(url) {
  if (typeof url !== 'string' || !url) return null;
  try {
    const parsed = new URL(url, document.baseURI);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) ? url : null;
  } catch (err) {
    return null;
  }
}

function outboundLink(href, label, projectName) {
  const link = el('a', 'card__action');
  link.href = href;
  link.rel = 'noopener';
  link.append(label);
  link.append(el('span', 'visually-hidden', ` for ${projectName}`));
  const arrow = el('span', null, '↗');
  arrow.setAttribute('aria-hidden', 'true');
  link.append(arrow);
  return link;
}

function buildCard(project) {
  const card = el('li', 'card');
  card.setAttribute('data-reveal', '');

  const accent = hexToTriple(project.accent);
  if (accent) card.style.setProperty('--card-accent', accent);

  const meta = el('p', 'card__meta');
  if (project.year) meta.append(el('span', 'card__year', project.year));
  if (project.kind) meta.append(el('span', 'card__kind', project.kind));
  if (meta.childElementCount) card.append(meta);

  const title = el('h3', 'card__title');
  const primary = safeUrl(project.demo) || safeUrl(project.repo);
  if (primary) {
    const link = el('a', 'card__link', project.name);
    link.href = primary;
    link.rel = 'noopener';
    title.append(link);
  } else {
    title.textContent = project.name;
  }
  card.append(title);

  card.append(el('p', 'card__blurb', project.blurb));

  if (Array.isArray(project.tags) && project.tags.length) {
    const tags = el('ul', 'card__tags');
    project.tags.forEach((tag) => tags.append(el('li', 'card__tag', tag)));
    card.append(tags);
  }

  const actions = el('p', 'card__actions');
  const repo = safeUrl(project.repo);
  const demo = safeUrl(project.demo);
  if (repo) actions.append(outboundLink(repo, 'Source', project.name));
  if (demo) actions.append(outboundLink(demo, 'Live', project.name));
  if (actions.childElementCount) card.append(actions);

  return card;
}

/* adding six cards makes the page taller, which pushes whatever the browser
   jumped to on load further down. re-aim at the target, unless the visitor
   started scrolling on their own while the fetch was in flight. */
const INTENT_EVENTS = ['wheel', 'touchmove', 'keydown'];
let scrollIntent = false;

function noteScrollIntent() {
  scrollIntent = true;
}

function watchScrollIntent(on) {
  INTENT_EVENTS.forEach((type) => {
    if (on) window.addEventListener(type, noteScrollIntent, { passive: true });
    else window.removeEventListener(type, noteScrollIntent);
  });
}

function reaimHash() {
  if (scrollIntent || !location.hash) return;
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
}

export async function initProjects() {
  const grid = document.querySelector('#work-grid');
  const status = document.querySelector('#work-status');
  if (!grid) return;
  watchScrollIntent(true);

  try {
    const response = await fetch(SOURCE, { headers: { accept: 'application/json' } });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);

    const data = await response.json();
    const projects = Array.isArray(data) ? data : data.projects;
    if (!Array.isArray(projects)) throw new Error('expected an array of projects');

    const cards = projects.filter((project) => project && project.name).map(buildCard);
    if (!cards.length) throw new Error('no projects in the file');

    grid.replaceChildren(...cards);
    if (status) status.textContent = '';
    reveal(cards);
    reaimHash();
  } catch (err) {
    if (status) {
      status.textContent =
        `Could not load ${SOURCE} (${err.message}). Opening index.html straight from ` +
        'disk blocks fetch in most browsers, so serve the folder over http instead.';
    }
  } finally {
    watchScrollIntent(false);
  }
}
