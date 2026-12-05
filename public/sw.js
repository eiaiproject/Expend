const CACHE = 'expend-shell-__BUILD_VERSION__'
const SHARE_CACHE = 'expend-share'
const SHARE_TTL = 15 * 60 * 1000
const MAX_IMAGE_BYTES = 20_000_000
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-maskable.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  ...__PRECACHE_ASSETS__,
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)))
})

async function cleanShares() {
  const cache = await caches.open(SHARE_CACHE)
  for (const request of await cache.keys()) {
    const response = await cache.match(request)
    if (!response || Number(response.headers.get('x-expires') || 0) <= Date.now()) {
      await cache.delete(request)
    }
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== CACHE && (key.startsWith('expend-shell-') || /^expend-[a-z0-9]+$/.test(key)) && key !== SHARE_CACHE) {
        await caches.delete(key)
      }
    }
    await cleanShares()
    await self.clients.claim()
  })())
})

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
  if (event.data?.type === 'CLEAN_SHARES') event.waitUntil(cleanShares())
})

async function handleShare(request) {
  try {
    await cleanShares()
    const form = await request.formData()
    const file = form.get('receipt')
    if (!(file instanceof Blob) || !file.size || file.size > MAX_IMAGE_BYTES || !file.type.startsWith('image/')) {
      return Response.redirect('/?shareError=1', 303)
    }
    const id = crypto.randomUUID()
    const cache = await caches.open(SHARE_CACHE)
    await cache.put('/shared-receipt/' + id, new Response(file, {
      headers: {
        'content-type': file.type,
        'x-filename': encodeURIComponent(file.name || 'bukti-transfer'),
        'x-expires': String(Date.now() + SHARE_TTL),
      },
    }))
    return Response.redirect('/?shared=' + id, 303)
  } catch {
    return Response.redirect('/?shareError=1', 303)
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.method === 'POST' && url.pathname === '/share-target') {
    event.respondWith(handleShare(request))
    return
  }
  if (request.method !== 'GET') return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    // A controlled client always receives the shell and chunks of the same release.
    if (request.mode === 'navigate') return (await cache.match('/index.html')) || fetch(request)
    // Build assets have content-hashed URLs and identical bytes for every Origin.
    const cached = await cache.match(request, { ignoreVary: url.pathname.startsWith('/assets/') })
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok && (/^\/(?:assets|tessdata|tesseract-core)\//.test(url.pathname) ||
        url.pathname === '/tesseract-worker.min.js')) {
      try { await cache.put(request, response.clone()) } catch { /* quota: keep app usable online */ }
    }
    return response
  })())
})
