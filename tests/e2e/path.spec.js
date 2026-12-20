// v3.17: 🧗 Đường chinh phục — thẻ trên trang chính, chơi level, sao, mở khóa, Boss + rương, nhảy cóc.
import { test, expect } from "@playwright/test";

// Micro giả đọc ĐÚNG những gì đang hiện (cặp từ thì đọc lần lượt hai từ)
function mockExactSR() {
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() {
      const pair = document.querySelector(".pairw");
      const el = document.querySelector(".bigword,.sent");
      const text = pair ? [...pair.querySelectorAll("span:not(.vs)")].map((s) => s.textContent).join(" ") : el ? el.textContent : "";
      setTimeout(() => this.onresult({ results: [[{ transcript: text }]] }), 30);
    }
  };
}
// Chương 1 cố định là "Âm cuối" (cặp từ, đọc từ, đọc câu) để test không phụ thuộc thứ tự tính theo điểm
const ORDER = ["final", "ending", "cluster", "lrn", "sh", "vowel", "vb", "th", "stress", "rhythm", "diph", "voice"];
const seed = (extra = {}) => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, streak: 3, diag: "2026-11-10", settings: { onboarded: true }, ...extra }));
};
const save = (page) => page.evaluate(() => window.__pq.store.save);
async function answerAll(page, n) {
  for (let k = 0; k < n; k++) {
    await expect(page.locator("p.sub", { hasText: new RegExp(`(Câu|Question) ${k + 1}/${n}`) })).toBeVisible();
    const it = await page.evaluate(() => window.__pq.lastItem);
    if (it.type === "listen") { const t = await page.evaluate(() => window.__pq.lastTarget); await page.locator(`.opt[data-w="${t}"]`).click(); }
    else await page.locator("#mic").click();
    await page.locator("#nx").click();
  }
}

test("🧗 Trang chính có thẻ Level 1; chơi đúng hết thì 3 sao, mở Level 2, có nhiệm vụ/huy hiệu đếm đúng", async ({ page }) => {
  await page.addInitScript(mockExactSR);
  await page.addInitScript(seed, { path: { order: ORDER } });
  await page.goto("/");
  await expect(page.locator(".pathcard")).toContainText("Đường chinh phục");
  await expect(page.locator("#go-level-n")).toContainText("Level 1");
  await page.locator("#go-level-n").click();
  await answerAll(page, 5);
  await expect(page.locator(".presult h2")).toContainText("Hoàn hảo");
  await expect(page.locator(".bigstars span.on")).toHaveCount(3);
  const s = await save(page);
  expect(s.path.stars["1"]).toBe(3);
  expect(s.stats.levels).toBe(1);
  await page.locator("#pnext").click();
  await expect(page.locator("p.sub", { hasText: /Câu 1\/5/ })).toBeVisible();
  await page.locator("#bk").click();
  await expect(page.locator(".pnode.cur")).toHaveAttribute("data-n", "2");
  await expect(page.locator('.pnode[data-n="1"]')).toHaveClass(/done/);
  await expect(page.locator('.pnode[data-n="3"]')).toHaveClass(/locked/);
});

test("🧗 Level khóa không chơi được; Boss ở level 10: thắng thì có sao theo khiên, mở rương (+XP, +đóng băng)", async ({ page }) => {
  await page.addInitScript(mockExactSR);
  const stars = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i + 1, 2]));
  await page.addInitScript(seed, { path: { order: ORDER, stars, chests: { 5: "2026-12-01" } }, freeze: 0 });
  await page.goto("/");
  await expect(page.locator("#go-level-n")).toContainText("⚔️ Level 10");
  await page.locator("#go-path").click();
  await page.locator('.pnode[data-n="11"]').click();
  await expect(page.locator(".bossbox")).toHaveCount(0);
  await page.locator('.pnode[data-n="10"]').click();
  await expect(page.locator(".bossname")).toBeVisible();
  for (let k = 0; k < 2; k++) { await page.locator("#mic").click(); await page.locator("#nx").click(); }
  await expect(page.locator(".presult")).toBeVisible();
  await expect(page.locator(".bigstars span.on")).toHaveCount(3);
  await expect(page.locator(".presult")).toContainText("rương +80 XP");
  const s = await save(page);
  expect(s.path.stars["10"]).toBe(3);
  expect(s.path.chests["10"]).toBeTruthy();
  expect(s.freeze).toBe(1);
  expect(Object.keys(s.boss)).toContain("final");
  await page.locator("#pmap").click();
  await expect(page.locator(".pnode.cur")).toHaveAttribute("data-n", "11");
});

test("🧗 Nhảy cóc: kỹ năng ≥ 80 thì có nút; đọc đúng 5 câu khó thì cả chương tính là qua", async ({ page }) => {
  await page.addInitScript(mockExactSR);
  await page.addInitScript(seed, { path: { order: ORDER }, skill: { final: 85 } });
  await page.goto("/");
  await page.locator("#go-path").click();
  await page.locator("#skip").click();
  await answerAll(page, 5);
  await expect(page.locator("#app h2")).toContainText("Nhảy cóc thành công");
  await page.locator("#pmap").click();
  await expect(page.locator(".pnode.cur")).toHaveAttribute("data-n", "11");
  await expect(page.locator(".pchap").first()).toContainText("Đã nhảy cóc");
});

test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("🧗 thẻ và màn đường đi bằng tiếng Anh, không tràn ngang", async ({ page }) => {
    await page.addInitScript(seed, { path: { order: ORDER, stars: { 1: 3, 2: 1 } } });
    await page.goto("/");
    await expect(page.locator(".pathcard")).toContainText("Quest Path");
    await page.locator("#go-path").click();
    await expect(page.locator("#app h2")).toContainText("Quest Path");
    await expect(page.locator(".pchap").first()).toContainText("Chapter 1");
    const vi = await page.evaluate(() => (document.querySelector("#app").innerText.match(/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/gi) || []).length);
    expect(vi).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.locator('.pnode[data-n="1"]')).toHaveAttribute("aria-label", /3\/3 stars/);
  });
});
