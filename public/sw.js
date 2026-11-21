/* Rumo — service worker: abre sem internet e entrega notificações.
   Páginas: rede primeiro (sempre a versão mais nova), cópia guardada se estiver offline.
   Arquivos com hash (assets/) e fontes: cópia guardada primeiro (nunca mudam). Supabase nunca é guardado. */
const CACHE = 'rumo-v3'
const BASICO = ['./', './index.html', './manifest.webmanifest', './icone-192.png']

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE)
    await c.addAll(BASICO)
    // Todos os arquivos do build (lista gerada no build): todas as telas abrem sem internet.
    try { const lista = await (await fetch('./precache.json', { cache: 'no-store' })).json(); await c.addAll(lista) } catch { /* segue com o básico */ }
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

async function guardadoPrimeiro(req) {
  const c = await caches.open(CACHE)
  const g = await c.match(req, { ignoreVary: true })
  if (g) return g
  const r = await fetch(req)
  if (r.ok || r.type === 'opaque') c.put(req, r.clone())
  return r
}
async function redePrimeiro(req, chave) {
  const c = await caches.open(CACHE)
  try {
    const r = await fetch(req)
    if (r.ok) c.put(chave || req, r.clone())
    return r
  } catch {
    return (await c.match(chave || req, { ignoreVary: true })) || (await c.match('./index.html')) || Response.error()
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(guardadoPrimeiro(req))
    return
  }
  if (req.mode === 'navigate') return e.respondWith(redePrimeiro(req, './index.html'))
  if (url.pathname.includes('/assets/')) return e.respondWith(guardadoPrimeiro(req))
  e.respondWith(redePrimeiro(req))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const hash = (e.notification.data && e.notification.data.hash) || '#/hoje'
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((abertas) => {
    for (const c of abertas) { if ('focus' in c) { c.navigate ? c.navigate('./' + hash) : null; return c.focus() } }
    return self.clients.openWindow('./' + hash)
  }))
})
