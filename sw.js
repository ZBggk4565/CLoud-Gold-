/* Cloud Gold - sw.js (network-first)
   يجلب أحدث نسخة من الإنترنت دائمًا، ولا يرجع للنسخة المحفوظة إلا عند انقطاع الإنترنت.
   غيّر رقم VERSION عند الحاجة لإجبار الهواتف على تنظيف الذاكرة القديمة. */
var VERSION = 'cg-v2';

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // لا نتدخل في طلبات السحابة (Supabase)
  e.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html') || caches.match('./'); });
    })
  );
});
