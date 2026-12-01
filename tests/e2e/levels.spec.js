// v3.12: Bậc thạo từng nhóm âm, thử thách lên bậc, độ khó thích ứng trong màn.
import { test, expect } from "@playwright/test";
import { mockGarbageSR } from "./mocks.js";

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
const seed = (extra = {}) => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, streak: 3, diag: "2026-11-10", settings: { onboarded: true }, ...extra }));
};
const answerAll = async (page, n) => {
  for (let k = 0; k < n; k++) {
    await expect(page.locator("p.sub", { hasText: new RegExp(`(Câu|Question) ${k + 1}/${n}`) })).toBeVisible();
    const it = await page.evaluate(() => window.__pq.lastItem);
    if (it.type === "listen") { const t = await page.evaluate(() => window.__pq.lastTarget); await page.locator(`.opt[data-w="${t}"]`).click(); }
    else await page.locator("#mic").click();
    await page.locator("#nx").click();
  }
};
const save = (page) => page.evaluate(() => window.__pq.store.save);

test("🚀 Thẻ thế giới hiện Thạo Bậc; skill 75 → có nút thử thách; đạt thì mastery tăng, có huy hiệu Leo bậc", async ({ page }) => {
  await page.addInitScript(mockExactSR);
  await page.addInitScript(seed, { skill: { final: 75 } });
  await page.goto("/");
  await expect(page.locator('.world[data-i="0"]')).toContainText("Thạo Bậc 1/3");
  await page.locator('.world[data-i="0"]').click();
  await expect(page.locator("#go-level")).toContainText("Bậc 2");
  await page.locator("#go-level").click();
  await answerAll(page, 6);
  await expect(page.locator("h2")).toContainText("Lên bậc thành công");
  const s = await save(page);
  expect(s.mastery.final).toBe(2);
  expect(s.skill.final).toBe(75);          // thử thách không đụng điểm kỹ năng
  expect(s.badges.levelup1).toBeTruthy();
  expect(s.stats.levelups).toBe(1);
  await page.locator("#back").click();
  await expect(page.locator("h2").first()).toContainText("Âm cuối");
  await expect(page.locator("p.sub").first()).toContainText("Thạo Bậc 2/3");
});

test("🚀 Đọc sai hết thì không lên bậc, không mất gì, nút vẫn còn", async ({ page }) => {
  await page.addInitScript(mockGarbageSR);
  await page.addInitScript(seed, { skill: { final: 75 } });
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await page.locator("#go-level").click();
  await answerAll(page, 6);
  await expect(page.locator("h2")).toContainText("Chưa lên bậc");
  const s = await save(page);
  expect(s.mastery.final).toBeUndefined();
  expect(s.skill.final).toBe(75);
  expect(s.stats.levelups).toBeUndefined();
  expect(s.badges.levelup1).toBeUndefined();
  await page.locator("#back").click();
  await expect(page.locator("#go-level")).toBeVisible();
});

test("🚀 Skill thấp thì chưa có nút thử thách", async ({ page }) => {
  await page.addInitScript(mockExactSR);
  await page.addInitScript(seed, { skill: { final: 60 } });
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await expect(page.locator("#go-level")).toHaveCount(0);
});

test("📈 Độ khó thích ứng: 2 câu đúng liên tiếp thì các câu sau khó lên và có thông báo", async ({ page }) => {
  await page.addInitScript(mockExactSR);
  await page.addInitScript(seed, { skill: { final: 30 }, mastery: { final: 0 } }); // bậc đang luyện = 1
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="words"]').click();
  const tiers = [];
  for (let k = 0; k < 6; k++) {
    await expect(page.locator("p.sub", { hasText: `Câu ${k + 1}/6` })).toBeVisible();
    const it = await page.evaluate(() => window.__pq.lastItem);
    const tier = it.d[it.d.length - 1];
    tiers.push(it.type === "pairsay" ? null : tier);
    if (it.type === "listen") { const t = await page.evaluate(() => window.__pq.lastTarget); await page.locator(`.opt[data-w="${t}"]`).click(); }
    else await page.locator("#mic").click();
    await page.locator("#nx").click();
    if (k === 1) await expect(page.locator("#toast")).toContainText("nâng độ khó");
  }
  const rest = tiers.slice(2).filter((x) => x != null);
  expect(rest.length).toBeGreaterThan(0);
  expect(rest.every((x) => x === 2)).toBe(true);
  expect(tiers.slice(0, 2).filter((x) => x != null).every((x) => x === 1)).toBe(true);
});

const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
const leftovers = (page) => page.evaluate((re) => document.body.innerText.split("\n").filter((l) => new RegExp(re, "i").test(l) && !/Tiếng Việt/.test(l)), VI.source);
test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("thẻ thế giới, nút thử thách và màn kết quả không còn chữ tiếng Việt", async ({ page }) => {
    await page.addInitScript(mockExactSR);
    await page.addInitScript(seed, { skill: { final: 75 } });
    await page.goto("/");
    await page.waitForFunction(() => window.__pq);
    await expect(page.locator('.world[data-i="0"]')).toContainText("Mastery 1/3");
    expect(await leftovers(page)).toEqual([]);
    await page.locator('.world[data-i="0"]').click();
    await expect(page.locator("#go-level")).toContainText("Tier 2 challenge");
    expect(await leftovers(page)).toEqual([]);
    await page.locator("#go-level").click();
    await answerAll(page, 6);
    await expect(page.locator("h2")).toContainText("Level up");
    expect(await leftovers(page)).toEqual([]);
  });
});
