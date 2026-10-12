/**
 * DataSmart Service Worker – Production Grade PWA
 * Strategy overview:
 *   - App shell (HTML/JS/CSS):  Network First → Cache Fallback
 *   - Static assets (fonts/images): Cache First → Network Fallback
 *   - API requests: Network First → Cache Fallback (non-sensitive only)
 *   - Offline page: served from cache when network totally unavailable
 */

const APP_VERSION = 'datasmart-v1.0.0';
const STATIC_CACHE = `${APP_VERSION}-static`;
const RUNTIME_CACHE = `${APP_VERSION}-runtime`;
const API_CACHE = `${APP_VERSION}-api`;
const OFFLINE_URL = '/offline.html';

// Assets to pre-cache on install
const PRECACHE_ASSETS = [
  '/',
  '/offline.html',
  '/site.webmanifest',
  '/datasmart.png',
];

// API paths that should NEVER be cached (sensitive / auth)
const NEVER_CACHE_PATTERNS = [
  /\/api\/login/,
  /\/api\/logout/,
  /\/api\/check/,
  /\/api\/register/,
  /\/api\/password/,
  /\/api\/pin/,
  /\/api\/wallet\/fund/,
  /\/api\/paystack/,
  /\/airtime\/purchase/,
  /\/data\/purchase/,
  /\/cable\/subscribe/,
  /\/electricity\/pay/,
  /\/exam\/purchase/,
  /\/auto-purchase/,
];

// API paths safe to cache with staleWhileRevalidate.
//
// SECURITY RULE: NO per-user financial or identity data may appear here.
// /api/balance, /api/profile, /api/history, /api/transaction, /api/referral
// are ALL user-specific. Caching them with staleWhileRevalidate causes the
// service worker to serve User A's data to User B on the first request after
// login — before the network response arrives. This is the root cause of the
// cross-user data leak.
//
// Only truly public, non-sensitive read endpoints belong here.
// Currently there are none. The array is intentionally empty.
const CACHEABLE_API_PATTERNS = [];

// Background sync queue tag
const SYNC_TAG = 'datasmart-bg-sync';

// ── Install ─────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      // Precache offline page + manifest — ignore failures gracefully
      await Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
          cache.add(url).catch((e) => console.warn('[SW] Precache failed:', url, e))
        )
      );
      // Activate immediately without waiting for old tabs to close
      await self.skipWaiting();
    })()
  );
});

// ── Activate ────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Clean up old caches
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith('datasmart-') && name !== STATIC_CACHE && name !== RUNTIME_CACHE && name !== API_CACHE)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
      // Take control of all open clients
      await self.clients.claim();
      // Notify clients that a new SW is active
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((client) =>
        client.postMessage({ type: 'SW_UPDATED', version: APP_VERSION })
      );
    })()
  );
});

// ── Fetch ────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and chrome-extension / devtools
  if (request.method !== 'GET') return;
  if (!url.protocol.startsWith('http')) return;
  if (url.hostname === 'localhost' && url.port === '5173') {
    // Dev server — pass through
    return;
  }

  // Skip sensitive API calls
  if (NEVER_CACHE_PATTERNS.some((p) => p.test(url.pathname))) return;

  // ── Google Fonts / external fonts → Cache First ──────────────────
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // ── Cacheable API responses → Stale While Revalidate ─────────────
  if (CACHEABLE_API_PATTERNS.some((p) => p.test(url.pathname))) {
    event.respondWith(staleWhileRevalidate(request, API_CACHE));
    return;
  }

  // ── API calls (other) → Network First, no caching ────────────────
  if (url.hostname === 'ella.ng' || url.pathname.startsWith('/api/')) {
    event.respondWith(networkOnly(request));
    return;
  }

  // ── Static assets (images, fonts bundled) → Cache First ──────────
  if (/\.(png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|eot)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // ── JS / CSS bundles → Stale While Revalidate ────────────────────
  if (/\.(js|css)$/i.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
    return;
  }

  // ── HTML navigation → Network First with offline fallback ─────────
  if (request.mode === 'navigate' || request.headers.get('Accept')?.includes('text/html')) {
    event.respondWith(networkFirstWithOfflineFallback(request));
    return;
  }

  // ── Everything else → Network First ──────────────────────────────
  event.respondWith(networkFirst(request, RUNTIME_CACHE));
});

// ── Background Sync ──────────────────────────────────────────────────
self.addEventListener('sync', (event) => {
  if (event.tag === SYNC_TAG) {
    event.waitUntil(replayQueuedRequests());
  }
});

// ── Push Notifications ───────────────────────────────────────────────
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch {
    data = { title: 'DataSmart', body: event.data?.text() ?? 'New notification' };
  }

  const title = data.title || 'DataSmart';
  const options = {
    body: data.body || '',
    icon: '/datasmart.png',
    badge: '/datasmart.png',
    data: { url: data.url || '/notifications' },
    vibrate: [200, 100, 200],
    actions: data.actions || [],
    tag: data.tag || 'datasmart-notification',
    renotify: true,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/app';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((c) => c.url.includes(url));
      if (existing) return existing.focus();
      return self.clients.openWindow(url);
    })
  );
});

// ── Message handler ──────────────────────────────────────────────────
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data?.type === 'QUEUE_REQUEST') {
    queueRequest(event.data.payload);
  }
  if (event.data?.type === 'GET_VERSION') {
    event.source?.postMessage({ type: 'VERSION', version: APP_VERSION });
  }
  if (event.data?.type === 'CLEAR_API_CACHE') {
    caches.delete(API_CACHE).then(() => {
      event.source?.postMessage({ type: 'API_CACHE_CLEARED' });
    });
  }
});

// ────────────────────────────────────────────────────────────────────
// Cache Strategy Helpers
// ────────────────────────────────────────────────────────────────────

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return new Response('Offline', { status: 503 });
  }
}

async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok && cacheName) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    if (cacheName) {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(request);
      if (cached) return cached;
    }
    return new Response('Offline', { status: 503 });
  }
}

async function networkOnly(request) {
  try {
    return await fetch(request);
  } catch {
    return new Response(JSON.stringify({ error: 'Network unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  return cached || (await networkPromise) || new Response('Offline', { status: 503 });
}

async function networkFirstWithOfflineFallback(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(RUNTIME_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Try cache first
    const cache = await caches.open(RUNTIME_CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;

    // Return offline page
    const offlineCache = await caches.open(STATIC_CACHE);
    const offlinePage = await offlineCache.match(OFFLINE_URL);
    if (offlinePage) return offlinePage;

    return new Response('<h1>DataSmart is offline</h1>', {
      status: 503,
      headers: { 'Content-Type': 'text/html' },
    });
  }
}

// ────────────────────────────────────────────────────────────────────
// Background Sync Queue
// ────────────────────────────────────────────────────────────────────

const REQUEST_QUEUE_KEY = 'datasmart-request-queue';

async function getQueue() {
  try {
    const clients = await self.clients.matchAll();
    // Use IndexedDB or fallback to a simple in-memory array
    // We communicate the queue through the client
    return [];
  } catch {
    return [];
  }
}

async function queueRequest(payload) {
  // Store in a simple cache entry as JSON
  const cache = await caches.open('datasmart-sync-queue');
  const queueRes = await cache.match(REQUEST_QUEUE_KEY);
  let queue = [];
  if (queueRes) {
    try {
      queue = await queueRes.json();
    } catch {}
  }
  queue.push({ ...payload, timestamp: Date.now(), id: Math.random().toString(36).slice(2) });
  await cache.put(
    REQUEST_QUEUE_KEY,
    new Response(JSON.stringify(queue), { headers: { 'Content-Type': 'application/json' } })
  );
}

async function replayQueuedRequests() {
  const cache = await caches.open('datasmart-sync-queue');
  const queueRes = await cache.match(REQUEST_QUEUE_KEY);
  if (!queueRes) return;

  let queue = [];
  try {
    queue = await queueRes.json();
  } catch {
    return;
  }

  const remaining = [];
  for (const item of queue) {
    try {
      const response = await fetch(item.url, {
        method: item.method,
        headers: item.headers,
        body: item.body,
      });
      if (response.ok) {
        // Notify clients of success
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach((client) =>
          client.postMessage({ type: 'SYNC_SUCCESS', item })
        );
        // Show notification
        await self.registration.showNotification('DataSmart – Request Completed', {
          body: `Your ${item.label || 'request'} was processed successfully.`,
          icon: '/datasmart.png',
          badge: '/datasmart.png',
          tag: 'sync-success',
          data: { url: item.redirectUrl || '/app' },
        });
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  // Update queue with failed items
  await cache.put(
    REQUEST_QUEUE_KEY,
    new Response(JSON.stringify(remaining), { headers: { 'Content-Type': 'application/json' } })
  );
}
