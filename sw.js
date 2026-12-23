/* PT Digital Center — service worker
 * หน้าเว็บ: โหลดของใหม่จากอินเทอร์เน็ตก่อนเสมอ ใช้สำเนาเฉพาะตอนออฟไลน์
 * ไม่เก็บข้อมูลจาก Apps Script (KPI / บุคลากร) ไว้ในเครื่อง
 */
const PREFIX = 'pt-digital-center-';
const CACHE = PREFIX + 'v1';
const SHELL = ['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const LIBS = ['https://cdn.jsdelivr.net','https://fonts.googleapis.com','https://fonts.gstatic.com'];

self.addEventListener('install',event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate',event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function save(request,response){
  if (response.ok) (await caches.open(CACHE)).put(request,response.clone());
  return response;
}

self.addEventListener('fetch',event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin){
    if (!request.url.startsWith(self.registration.scope)) return;
    const key = request.mode === 'navigate' ? './' : request;
    event.respondWith(fetch(request,{cache:'no-cache'}).then(r => save(key,r))
      .catch(async () => (await caches.match(key)) || Response.error()));
    return;
  }
  if (LIBS.includes(url.origin)){
    event.respondWith(caches.match(request).then(hit => hit || fetch(request).then(r => save(request,r))));
  }
});
