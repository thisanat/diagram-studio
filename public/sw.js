// Service worker: เก็บไฟล์หน้าเว็บไว้ในเครื่อง ให้เปิดแอปจากหน้าจอโฮมได้แม้ไม่มีเน็ต
// (ฟีเจอร์ AI ยังต้องใช้อินเทอร์เน็ต) เมื่อแก้ไฟล์ใน public/ ให้เปลี่ยนเลขเวอร์ชันด้านล่าง
const CACHE = 'diagram-studio-v5';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'ai-client.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'vendor/anthropic-sdk.mjs'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.includes('/api/')) return; // คำขอ AI ไม่เก็บ
  const sameOrigin = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !font) return;
  // ใช้ของในเครื่องก่อนเพื่อให้เปิดเร็ว แล้วอัปเดตจากเน็ตเบื้องหลัง
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req);
    const fresh = fetch(req).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || fresh;
  }));
});
