// Mở app ngay từ bản đã lưu. Có bản mới thì tên C đổi: tải bản mới, rồi app báo cập nhật.
const C = "hta-18", KEEP = [C, "hta-sub", "hta-giong", "hta-font"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(["./", "icon-192.png", "icon-180.png", "manifest.webmanifest", "giong.txt", "cau.txt"].map(x => new Request(x, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => !KEEP.includes(x)).map(x => caches.delete(x)))).then(() => clients.claim())));
const get = async (n, q, key, opt) => { const c = await caches.open(n), h = await c.match(key || q, {ignoreSearch: n === C}); if (h) return h; const r = await fetch(q, opt); if (r.ok) c.put(q, r.clone()).catch(() => {}); return r; };
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (q.method !== "GET" || q.headers.has("range") || (u.origin !== location.origin && !font)) return;
  if (font) e.respondWith(get("hta-font", q));
  else if (q.mode === "navigate") e.respondWith(caches.open(C).then(c => c.match("./")).then(r => r || fetch(q)));
  else e.respondWith(get(C, q, null, {cache: "no-cache"}));
});
