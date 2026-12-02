// Service worker: lưu sẵn toàn bộ game để chơi offline.
// Khi đổi file, tăng VERSION để người chơi nhận bản mới.
const VERSION = "pq-v3.13.0";
const PRECACHE = [
  "./", "index.html", "guide.html", "guide-en.html", "pilot.html", "style.css", "manifest.webmanifest",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png",
  "src/main.js", "src/data/worlds.js",
  "src/engine/util.js", "src/engine/analyze.js", "src/engine/scoring.js", "src/engine/game.js", "src/engine/storage.js", "src/engine/azure-interpret.js", "src/engine/srs.js", "src/engine/err-phone.js", "src/engine/voices.js", "src/engine/quests.js", "src/engine/achievements.js", "src/engine/events.js", "src/engine/modes.js", "src/engine/scorer.js", "src/engine/pilot.js", "src/engine/zip.js", "src/engine/cohort.js", "src/engine/session.js", "src/engine/levels.js", "src/engine/ics.js", "src/engine/report.js", "src/data/humor.js", "src/data/profiles.js", "src/i18n/index.js", "src/i18n/en.js",
  "src/ui/dom.js", "src/ui/audio.js", "src/ui/azure-client.js", "src/ui/play.js", "src/ui/screens.js", "src/ui/recorder.js", "src/ui/mouth.js", "src/ui/charts.js", "src/ui/rewards.js", "src/ui/modes.js", "src/ui/fx.js", "src/ui/share.js", "src/ui/onboarding.js", "src/ui/install.js", "src/ui/pilot-ui.js", "src/pilot/app.js"
];

self.addEventListener("install", (e) => {
  // Không tự skipWaiting: bản mới chờ người chơi bấm "Tải lại" để không đổi code giữa lúc đang làm bài
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)));
});
self.addEventListener("message", (e) => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Cùng nguồn: trả bản lưu ngay, đồng thời tải bản mới về cho lần sau (stale-while-revalidate).
// Không đụng tới /api/ (token Azure) và các nguồn khác (Azure, CDN của Speech SDK).
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    if (res) return res;
    if (req.mode === "navigate") return cache.match("index.html");
    return new Response("Offline", { status: 503 });
  }));
});
