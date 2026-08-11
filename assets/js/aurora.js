/* the canvas only adds slow movement and grain on top of the css gradients.
   it is rendered at 60% of viewport size and stretched back up: everything
   drawn here is either heavily blurred or noise, so the loss never shows. */

// todo: move this to an offscreencanvas worker if it ever shows up in a profile

const RENDER_SCALE = 0.6;
const FRAME_MS = 1000 / 30;
const GRAIN_TILE = 96;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const BLOBS = [
  {
    token: '--aurora-1',
    origin: [0.24, 0.3],
    orbit: [0.18, 0.1],
    radius: 0.62,
    alpha: 0.5,
    speed: 0.00007
  },
  {
    token: '--aurora-2',
    origin: [0.78, 0.22],
    orbit: [0.14, 0.16],
    radius: 0.55,
    alpha: 0.45,
    speed: 0.00005
  },
  {
    token: '--aurora-3',
    origin: [0.55, 0.75],
    orbit: [0.2, 0.12],
    radius: 0.5,
    alpha: 0.3,
    speed: 0.00009
  }
];

function readTriple(styles, token, fallback) {
  const raw = styles.getPropertyValue(token).trim();
  const parts = raw.split(/[\s,]+/).map(Number);
  return parts.length === 3 && parts.every((n) => Number.isFinite(n)) ? parts : fallback;
}

function makeGrain() {
  const tile = document.createElement('canvas');
  tile.width = GRAIN_TILE;
  tile.height = GRAIN_TILE;
  const ctx = tile.getContext('2d');
  if (!ctx) return null;

  const image = ctx.createImageData(GRAIN_TILE, GRAIN_TILE);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = 120 + Math.random() * 135;
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return tile;
}

export function initAurora(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grain = makeGrain();
  let width = 0;
  let height = 0;
  let theme = { colours: [], strength: 0.5, grainOpacity: 0.05, light: false };
  let rafId = 0;
  let last = 0;

  function readTheme() {
    const styles = getComputedStyle(document.documentElement);
    theme = {
      colours: BLOBS.map((blob, i) =>
        readTriple(styles, blob.token, [[99, 102, 241], [168, 85, 247], [56, 189, 248]][i])
      ),
      strength: Number(styles.getPropertyValue('--aurora-strength')) || 0.5,
      grainOpacity: Number(styles.getPropertyValue('--grain-opacity')) || 0.04,
      light: styles.colorScheme.includes('light')
    };
  }

  function resize() {
    width = Math.max(1, Math.round(window.innerWidth * RENDER_SCALE));
    height = Math.max(1, Math.round(window.innerHeight * RENDER_SCALE));
    canvas.width = width;
    canvas.height = height;
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = theme.light ? 'source-over' : 'lighter';

    const span = Math.max(width, height);
    BLOBS.forEach((blob, index) => {
      const [r, g, b] = theme.colours[index];
      const drift = time * blob.speed;
      const x = (blob.origin[0] + Math.sin(drift + index) * blob.orbit[0]) * width;
      const y = (blob.origin[1] + Math.cos(drift * 0.8 + index) * blob.orbit[1]) * height;
      const radius = span * blob.radius;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      const alpha = blob.alpha * theme.strength;
      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
      gradient.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${alpha * 0.35})`);
      gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    const pattern = grain && ctx.createPattern(grain, 'repeat');
    if (pattern) {
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = theme.grainOpacity;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    ctx.globalCompositeOperation = 'source-over';
  }

  function loop(time) {
    if (time - last >= FRAME_MS) {
      last = time;
      draw(time);
    }
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function start() {
    stop();
    if (reduceMotion.matches) {
      draw(0);
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  let resizeFrame = 0;
  window.addEventListener(
    'resize',
    () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        resize();
        if (reduceMotion.matches) draw(0);
      });
    },
    { passive: true }
  );

  document.addEventListener('themechange', () => {
    readTheme();
    if (reduceMotion.matches) draw(0);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  reduceMotion.addEventListener('change', start);

  readTheme();
  resize();
  start();
}
