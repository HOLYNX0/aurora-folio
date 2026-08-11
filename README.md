<div align="center">
  <img src="assets/logo.svg" width="76" alt="">
  <h1>aurora-folio</h1>
  <p>A dark portfolio template: three stylesheets, six ES modules, no build step.</p>
  <p><a href="https://ghassane.github.io/aurora-folio/">Live demo</a></p>
</div>

## Quick start

1. Clone the repo, or use it as a template on GitHub.
2. Serve the folder. Any static server does:

   ```sh
   python3 -m http.server 8000
   # then open http://localhost:8000
   ```

3. Replace `Rae Nakamura` everywhere. She is the placeholder author and turns up
   in `index.html`, `404.html` and `site.webmanifest`.
4. Replace `ghassane` in `index.html` (canonical and Open Graph URLs), in
   `data/projects.json` and in this file.
5. Rewrite `data/projects.json`. Order in the file is the order on the page.
6. Drop your own `assets/logo.svg` and `assets/og.png` in place of the ones here.

You can open `index.html` by double-clicking it, and most of the page works,
but Chrome and Firefox refuse to load ES modules and `fetch()` over `file://`.
The project grid needs both, so it will show an error until you serve the
folder over HTTP. Safari is more relaxed about it.

There is no bundler, no package manager, and nothing to install. The cost is
real: no minification, no autoprefixing, six module requests instead of one
bundle. On a page this small those extra round trips are noise over HTTP/2, and
the payoff is that the repo still deploys in five years without a dependency
audit or a toolchain that has moved on without you.

## Project structure

```text
aurora-folio/
├── index.html                 markup for the whole page
├── 404.html                   same shell, one message
├── robots.txt
├── site.webmanifest
├── assets/
│   ├── logo.svg               yours to replace
│   ├── og.png                 1200x630 social card
│   ├── css/
│   │   ├── reset.css          the handful of resets worth having
│   │   ├── tokens.css         every colour, size and duration
│   │   └── main.css           layout and components
│   └── js/
│       ├── main.js            entry point, wires the rest together
│       ├── theme.js           light/dark, localStorage, OS preference
│       ├── nav.js             mobile menu, scrollspy, sticky header state
│       ├── reveal.js          IntersectionObserver scroll reveal
│       ├── projects.js        renders the work grid from JSON
│       └── aurora.js          canvas blob and grain layer
├── data/
│   └── projects.json          the work section, as data
└── .github/
    └── workflows/
        └── pages.yml          deploy on push to main
```

## Customising

All the knobs are in `assets/css/tokens.css`. If you find yourself typing a hex
value into `main.css`, add a token instead. The dark palette is the `:root`
block; the light one is under `[data-theme='light']`, and repeated inside a
`prefers-color-scheme` query so the no-JavaScript path still respects the OS.

| Variable | Controls | Dark | Light |
| --- | --- | --- | --- |
| `--bg` | Page background | `#0b0b12` | `#f6f5fb` |
| `--bg-sunken` | Footer, tag chips | `#08080e` | `#eeecf7` |
| `--surface` | Cards, header when scrolled | `#13131d` | `#ffffff` |
| `--border` | Hairlines | `#262636` | `#e0dded` |
| `--text` | Body copy | `#ece9f5` | `#16161f` |
| `--text-muted` | Secondary copy | `#a5a1b8` | `#56526b` |
| `--accent` | Links, gradient start | `#818cf8` | `#4f46e5` |
| `--accent-2` | Focus ring, gradient end | `#c084fc` | `#9333ea` |
| `--on-accent` | Text on a filled button | `#0b0b12` | `#ffffff` |
| `--aurora-1` `--aurora-2` `--aurora-3` | Blob colours, as RGB triples so the canvas can read them | `99 102 241`, `168 85 247`, `56 189 248` | as dark |
| `--aurora-strength` | Opacity of the whole background | `0.55` | `0.28` |
| `--aurora-veil` | Flat wash over the blobs, the thing keeping body copy readable | `rgb(8 8 14 / 0.5)` | `rgb(246 245 251 / 0.3)` |
| `--grain-opacity` | Film grain over the blobs | `0.05` | `0.03` |
| `--font-sans` | Body typeface | system stack | as dark |
| `--text-3xl` | Hero size, fluid | `clamp(2.4rem, 1.5rem + 4vw, 4.5rem)` | as dark |
| `--wrap` | Max content width | `68rem` | as dark |
| `--radius-l` | Card corners | `1.375rem` | as dark |
| `--header-height` | Sticky header, also the anchor offset | `4rem` | as dark |
| `--dur` | Base transition duration | `260ms` | as dark |

Each entry in `data/projects.json` takes `name`, `kind`, `year`, `blurb`,
`tags`, and an optional `accent` hex that tints the card's top rule and its
hover border. `repo` and `demo` are both optional; whichever exists becomes the
title link, and both appear as text links underneath.

The work section is a JSON file rather than a CMS on purpose. A CMS means a
build step, an account, an API key in a secret, and a second place to be logged
into when you want to fix a typo. Six projects change twice a year. Editing a
file and pushing is faster than any of that, and the file is diffable.

Changing colours is the easy part. If you touch `--accent` or `--text-muted`,
check the contrast against `--bg` before you commit: every pair shipped here
clears WCAG AA at 4.5:1, and it is easy to lose that with a slightly prettier
purple.

## Deploying

Push to `main`. The workflow in `.github/workflows/pages.yml` checks that
`data/projects.json` parses, then uploads the repo as a Pages artifact and
deploys it. Before the first run, go to Settings, Pages, and set the source to
GitHub Actions.

Every path in the HTML is relative, so the site works at
`https://user.github.io/aurora-folio/` with no base-path configuration. Only
the canonical link and the Open Graph URLs are absolute, and those are the
`ghassane` strings from the Quick start. For a custom domain, add a
`CNAME` file at the root and update those URLs.

Nothing about the site is GitHub-specific. Netlify, Cloudflare Pages, S3 and an
nginx box all serve it as-is, with no build command.

## Browser support

Chrome and Edge 108+, Firefox 105+, Safari 15.4+. The floor is set by `svh`
units, `:focus-visible` and the `instant` scroll behaviour, which landed across
2022. `text-wrap: balance` is used where it exists and ignored where it does
not. Nothing here is polyfilled and nothing supports Internet Explorer.

Motion is off by default for anyone with `prefers-reduced-motion: reduce`. That
is not just a CSS override: `aurora.js` skips its animation loop and paints one
static frame, and `reveal.js` shows everything immediately rather than waiting
on an observer.

Known limitations, in the order they are likely to annoy you:

- Opening `index.html` from disk leaves the work section empty in Chrome and
  Firefox, for the reason in Quick start.
- GitHub Pages serves `404.html` for any missing URL, and the stylesheet links
  are relative. A miss at `/aurora-folio/nope` is styled; `/aurora-folio/a/b/c`
  is not. The site has one page, so this is rarely worth fixing.
- The manifest only has an SVG icon. Android install prompts prefer a maskable
  PNG, so add 192px and 512px versions if you care about that.
- The canvas repaints the full viewport at 30fps. It pauses on a hidden tab,
  but it is still the most expensive thing on the page by some distance.
- No blog, no i18n, no analytics, no contact form. A contact form needs a
  backend, and this template deliberately does not have one.

## License

MIT, see [LICENSE](LICENSE). The logo in `assets/` is a placeholder; replace it
with your own before you publish anything.
