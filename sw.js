// Có mạng: lấy bản mới nhất. Mất mạng: mở bản đã lưu.
const C = "hta-17";
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(["./", "icon-192.png", "manifest.webmanifest"]))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x !== "hta-sub").map(x => caches.delete(x)))).then(() => clients.claim())));
const put = (q, r) => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(q, k)); } return r; };
const old = q => caches.match(q, {ignoreSearch: true}).then(r => r || (q.mode === "navigate" ? caches.match("./") : undefined));
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (q.method !== "GET" || q.headers.has("range") || (u.origin !== location.origin && !font)) return;
  if (font) { e.respondWith(caches.match(q).then(r => r || fetch(q).then(r => put(q, r)))); return; }
  // mạng chậm quá 2,5 giây: mở bản đã lưu ngay, bản mới vẫn tải ngầm cho lần sau
  const net = fetch(q).then(r => put(q, r)); e.waitUntil(net.catch(() => {}));
  e.respondWith(new Promise((ok, no) => {
    const tm = setTimeout(() => old(q).then(r => { if (r) ok(r); }), 2500);
    net.then(r => { clearTimeout(tm); ok(r); }, x => { clearTimeout(tm); old(q).then(r => r ? ok(r) : ok(Response.error())); });
  }));
});
