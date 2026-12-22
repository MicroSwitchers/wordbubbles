// Increase the version whenever any app file changes, so users get the update.
const CACHE_PREFIX = 'word-bubbling-';
const CACHE_NAME = CACHE_PREFIX + 'v1.3.0';

const APP_FILES = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png'
];
// Must be the same URL as the font <link> in index.html
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lexend:wght@300;400;500;600;700;800;900&family=Atkinson+Hyperlegible:wght@400;700&family=Comic+Neue:wght@400;700&family=Arimo:wght@400;700&display=swap';

async function cacheFonts(cache) {
  const response = await fetch(FONTS_URL);
  if (!response.ok) throw new Error('Fonts: HTTP ' + response.status);
  await cache.put(FONTS_URL, response.clone());
  const css = await response.text();
  // The basic Latin files; other alphabets are cached when they are first used
  const faces = (css.match(/@font-face\s*{[^}]*}/g) || []).filter(f => /U\+0000-00FF/i.test(f));
  const urls = new Set(faces.map(f => /url\(['"]?([^)'"]+)/.exec(f)[1]));
  await cache.addAll([...urls]);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // 'reload' skips the browser's HTTP cache so an update never stores old files
    await cache.addAll(APP_FILES.map(url => new Request(url, { cache: 'reload' })));
    // If the font server cannot be reached, the app still installs with standard fonts
    await cacheFonts(cache).catch(error => console.warn('Fonts not cached:', error));
  })());
});

self.addEventListener('activate', event => {
  // Only remove this app's old caches, not those of other apps on the same site
  event.waitUntil(caches.keys().then(names => Promise.all(
    names.filter(n => n.startsWith(CACHE_PREFIX) && n !== CACHE_NAME).map(n => caches.delete(n))
  )));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith('http')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      const sameOrigin = new URL(request.url).origin === self.location.origin;
      const isFont = request.url.startsWith('https://fonts.gstatic.com/') || request.url === FONTS_URL;
      if (response.status === 200 && (sameOrigin || isFont)) {
        event.waitUntil(cache.put(request, response.clone()));
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const page = await cache.match('index.html');
        if (page) return page;
      }
      throw error;
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});
