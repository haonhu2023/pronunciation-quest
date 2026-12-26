import { test, expect } from "@playwright/test";
import { mockGarbageSR, mockPerfectSR } from "./mocks.js";


async function open(page, mock) {
  await page.addInitScript(mock);
  await page.addInitScript(() => localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), diag: "2026-11-20", skill: { th: 30 }, settings: { onboarded: true } })));
  await page.goto("/");
  await page.waitForFunction(() => window.__pq && window.__pq.store.save);
}
// Chạy một buổi "ôn tập" gồm các từ TH cho trước
const run = (page, ws) => page.evaluate(async (ws) => {
  const { play } = await import("/src/ui/play.js"), { WORLDS } = await import("/src/data/worlds.js");
  const th = WORLDS.find((w) => w.id === "th");
  const items = th.words.slice(0, ws).map((d) => ({ type: "word", d, cat: "th", w: "th" }));
  window.__fin = [];
  play({ items, mode: "quick", onExit: () => window.__fin.push("exit"), onFinish: (s) => { window.__fin.push(s); document.querySelector("#app").innerHTML = "<h2>XONG</h2>"; } });
}, ws);
async function say(page) { await page.locator("#mic").click(); await expect(page.locator("#fb .score")).toBeVisible(); }

test("🔁 Câu sai được làm lại cuối buổi (tối đa 3), màn kết quả cho nghe lại", async ({ page }) => {
  await open(page, mockGarbageSR);
  await run(page, 4);
  for (let k = 0; k < 4; k++) { await say(page); await page.locator("#nx").click(); }
  await expect(page.locator("p.sub").first()).toContainText("Làm lại câu sai 1/3");
  for (let k = 0; k < 3; k++) { await say(page); await page.locator("#nx").click(); }
  await expect(page.locator("h2")).toHaveText("XONG");
  await expect(page.locator(".rcp")).toHaveCount(4);
  await expect(page.locator(".rcp .w-ok")).toHaveCount(0);
  const fin = await page.evaluate(() => window.__fin);
  expect(fin).toHaveLength(1); expect(fin[0]).toHaveLength(4); // chỉ tính điểm lần đầu
});
test("🔁 Bỏ qua vòng làm lại vẫn được tổng kết; sửa đúng thì được đánh dấu", async ({ page }) => {
  await open(page, () => {
    window.__bad = true;
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { const w = window.__bad ? "banana pancake" : document.querySelector(".bigword").textContent; setTimeout(() => this.onresult({ results: [[{ transcript: w }]] }), 30); }
    };
  });
  await run(page, 2);
  for (let k = 0; k < 2; k++) { await say(page); await page.locator("#nx").click(); }
  await expect(page.locator("p.sub").first()).toContainText("Làm lại câu sai 1/2");
  await page.evaluate(() => { window.__bad = false; });
  await say(page); await page.locator("#nx").click();
  await page.locator("#bk").click();
  await expect(page.locator("h2")).toHaveText("XONG");
  await expect(page.locator(".rcp")).toHaveCount(2);
  await expect(page.locator(".rcp .w-ok")).toHaveCount(1);
  const r = await page.evaluate(() => ({ fin: window.__fin, srs: Object.values(window.__pq.store.save.srs).map((x) => x.b) }));
  expect(r.fin).toHaveLength(1); expect(r.srs).toEqual([1, 1]); // vẫn hẹn ngày mai
});
test("✅ Đúng hết thì không có vòng làm lại và không có danh sách nghe lại", async ({ page }) => {
  await open(page, mockPerfectSR);
  await run(page, 2);
  for (let k = 0; k < 2; k++) { await say(page); await page.locator("#nx").click(); }
  await expect(page.locator("h2")).toHaveText("XONG");
  await expect(page.locator(".recap")).toHaveCount(0);
});
