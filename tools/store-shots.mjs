// Chụp lại 10 ảnh điện thoại cho trang Google Play (store/vi-1..5.png, en-1..5.png, 1080×1920). Chạy khi giao diện đổi:
//   node tools/store-shots.mjs
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PORT = "8161";
const srv = spawn("node", ["server.js"], { cwd: ROOT, env: { ...process.env, PORT }, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 700));
const b = await chromium.launch();
try {
  for (const lang of ["vi", "en"]) {
    const p = await b.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true, locale: lang === "vi" ? "vi-VN" : "en-US" });
    await p.clock.setFixedTime(new Date("2026-12-21T09:00:00")); // thứ Hai, buổi sáng: giải đấu còn đủ 7 ngày
    await p.addInitScript((lang) => {
      window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { setTimeout(() => this.onresult({ results: [[{ transcript: "tink" }]] }), 30); } }; // máy nghe giả cho ảnh 5
      if (localStorage.getItem("pq-save-v3")) return;
      const day = "2026-12-21", stars = Object.fromEntries([3, 3, 3, 3, 2, 3, 3, 2, 3, 3, 3, 2, 3].map((n, i) => [i + 1, n]));
      const q = (id, metric, goal, prog) => ({ id, metric, goal, prog, done: prog >= goal, text: id });
      localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 1650, streak: 6, last: day, diag: "2026-12-15", badges: {},
        skill: { final: 82, ending: 64, cluster: 58, lrn: 70, sh: 76, vowel: 60, vb: 72, th: 55, stress: 50 },
        path: { stars, chests: { 5: 1, 10: 1 }, skip: {} }, day: { d: day, secs: 190, hit: false }, daylog: [{ d: day, secs: 190, answers: 14, correct: 11, modes: {} }],
        quests: { d: day, bonus: false, list: [q("level", "level", 2, 2), q("correct", "correct", 10, 7), q("speed", "speed15", 1, 0)] },
        best: { speed: 21, survival: 14 }, shop: { coins: 230, earned: 290, owned: { mo_glasses: "2026-12-01" }, equip: { outfit: "mo_glasses" }, shield: 0, init: "2026-12-01" },
        settings: { onboarded: true, theme: "dark", lang } }));
    }, lang);
    await p.goto(`http://localhost:${PORT}/`);
    await p.waitForFunction(() => window.__pq);
    await p.evaluate(async () => { // 250 XP trong tuần này để có thứ hạng
      const L = await import("/src/engine/league.js"), s = window.__pq.store.save, l = L.ensureLeague(s);
      l.tier = 1; l.base = s.xp - 250; (await import("/src/ui/screens.js")).home();
    });
    const shot = async (n) => { await p.waitForTimeout(400); await p.screenshot({ path: path.join(ROOT, "store", `${lang}-${n}.png`) }); };
    await p.waitForTimeout(2600); await shot(1);
    await p.locator("#go-path").click(); await p.locator(".curch").evaluate((e) => scrollTo(0, e.offsetTop - 150)); await shot(2);
    await p.locator("#bk").click(); await p.locator("#go-league").click(); await p.evaluate(() => scrollTo(0, 0)); await shot(3);
    await p.locator("#st-coins").click(); await p.evaluate(() => scrollTo(0, 0)); await shot(4);
    await p.locator('nav button[data-go="home"]').click(); // ảnh 5: đọc sai và được chỉ cách sửa
    await p.evaluate(async () => {
      const { play } = await import("/src/ui/play.js"), { WORLDS } = await import("/src/data/worlds.js");
      play({ items: [{ type: "word", d: WORLDS.find((w) => w.id === "th").words.find((d) => d[0] === "think"), cat: "th", w: "th" }], onExit() {}, onFinish() {} });
    });
    await p.locator("#mic").click(); await p.locator(".fix").waitFor(); await p.evaluate(() => scrollTo(0, 170)); await shot(5);
    await p.close();
  }
} finally { await b.close(); srv.kill(); }
