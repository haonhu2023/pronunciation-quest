// Service worker: lưu sẵn toàn bộ game để chơi offline.
// Khi đổi file, tăng VERSION để người chơi nhận bản mới.
const VERSION = "pq-v3.30.0";
const PRECACHE = [
  "./", "index.html", "guide.html", "guide-en.html", "privacy.html", "pilot.html", "style.css", "manifest.webmanifest",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png",
  "src/main.js", "src/data/worlds.js", "src/data/arpa.js", "src/engine/phone-score.js", "src/ui/local-model.js", "src/engine/path.js", "src/ui/path.js", "src/engine/shop.js", "src/ui/shop.js", "src/engine/league.js", "src/ui/league.js",
  "src/engine/util.js", "src/engine/topics.js", "src/engine/usage.js", "src/engine/inapp.js", "src/ui/inapp.js", "src/engine/feedback.js", "src/ui/feedback.js", "src/engine/fix.js", "src/engine/habit.js", "src/ui/voice-diary.js", "src/engine/analyze.js", "src/engine/scoring.js", "src/engine/game.js", "src/engine/storage.js", "src/engine/azure-interpret.js", "src/engine/srs.js", "src/engine/err-phone.js", "src/engine/voices.js", "src/engine/quests.js", "src/engine/achievements.js", "src/engine/events.js", "src/engine/modes.js", "src/engine/scorer.js", "src/engine/pilot.js", "src/engine/zip.js", "src/engine/cohort.js", "src/engine/session.js", "src/engine/levels.js", "src/engine/ics.js", "src/engine/report.js", "src/data/humor.js", "src/data/profiles.js", "src/i18n/index.js", "src/i18n/en.js", "src/i18n/es.js", "src/i18n/pt.js", "src/i18n/id.js",
  "src/ui/dom.js", "src/ui/audio.js", "src/ui/azure-client.js", "src/ui/play.js", "src/ui/screens.js", "src/ui/recorder.js", "src/ui/mouth.js", "src/ui/charts.js", "src/ui/rewards.js", "src/ui/modes.js", "src/ui/fx.js", "src/ui/share.js", "src/ui/onboarding.js", "src/ui/install.js", "src/ui/back.js", "src/ui/pilot-ui.js", "src/pilot/app.js"
];

self.addEventListener("install", (e) => {
  // cache "reload": bỏ qua bộ nhớ đệm HTTP (GitHub Pages cho giữ 10 phút), nếu không bản mới có thể lưu nhầm file cũ
  // Không tự skipWaiting: bản mới chờ người chơi bấm "Tải lại" để không đổi code giữa lúc đang làm bài
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" })))));
});
self.addEventListener("message", (e) => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    // Giữ lại cache "pq-model-*" (mô hình chấm trên máy ~242 MB): không bắt người chơi tải lại mỗi lần cập nhật
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && !k.startsWith("pq-model")).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Trang "cách ly" (COOP + COEP) thì bộ chấm trên máy mới chạy được nhiều luồng (SharedArrayBuffer). GitHub Pages không
// cho đặt header nên service worker tự thêm vào trang. "credentialless": tài nguyên nguồn khác (CDN Speech SDK) vẫn tải được.
function isolate(res) {
  if (!res || res.type === "opaque" || res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Embedder-Policy", "credentialless");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
// Cùng nguồn: đã lưu thì dùng bản lưu, không tải lại từng file. Tải lẻ từng file lúc web vừa lên bản mới sẽ trộn file
// của hai phiên bản trong một cache, module import hụt tên là app trắng màn hình. Bản mới chỉ vào trọn bộ qua VERSION.
// Không đụng tới /api/ (token Azure) và các nguồn khác (Azure, CDN của Speech SDK, Hugging Face).
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  // Thư viện chạy mô hình (11 MB): lưu cùng cache với mô hình, tải một lần, không tải lại khi game lên phiên bản
  if (url.pathname.includes("/vendor/ort/")) {
    // isolate(): luồng phụ (worker) của trang cách ly cũng phải có COEP, thiếu thì trình duyệt chặn và bộ chấm treo
    e.respondWith(caches.open("pq-model-1").then(async (c) => isolate((await c.match(req, { ignoreSearch: true })) ||
      await fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  const nav = req.mode === "navigate";
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return nav ? isolate(hit) : hit;
    const res = await fetch(req).catch(() => null);
    if (res) return nav ? isolate(res) : res;
    if (nav) return isolate(await cache.match("index.html"));
    return new Response("Offline", { status: 503 });
  }));
});
