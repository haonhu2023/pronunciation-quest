// v3.14: thế giới "Nguyên âm đôi & /ɜː/": mở sau Nhấn câu & nhịp điệu, nghe phân biệt cặp, lỗi nguyên âm đôi ghi đúng họ.
import { test, expect } from "@playwright/test";
// Micro giả luôn nghe thành "wet" (người học đọc nguyên âm đôi thành nguyên âm đơn)
function mockWet() {
  window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { setTimeout(() => this.onresult({ results: [[{ transcript: "wet" }]] }), 30); } };
}

const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, streak: 3, diag: "2026-11-10", settings: { onboarded: true },
    skill: { rhythm: 60 }, prog: { rhythm: { sstress: 1, words: 1, sent: 1 } } }));
};
const leftovers = (page) => page.evaluate((re) => document.body.innerText.split("\n").filter((l) => new RegExp(re, "i").test(l) && !/Tiếng Việt/.test(l)), VI.source);
const open = async (page, name) => {
  await page.goto("/");
  await page.locator(".world", { hasText: name }).click();
};

test("🌊 Thế giới mới mở sau Nhấn câu & nhịp điệu; nghe phân biệt chọn đúng thì qua", async ({ page }) => {
  await page.addInitScript(seed);
  await open(page, "Nguyên âm đôi");
  await page.locator('button[data-s="listen"]').click();
  const it = await page.evaluate(() => window.__pq.lastItem);
  expect(it.type).toBe("listen"); expect(it.cat).toBe("diph");
  const target = await page.evaluate(() => window.__pq.lastTarget);
  await page.locator(`.opt[data-w="${target}"]`).click();
  await expect(page.locator("#nx")).toBeVisible();
});

test("🌊 Đọc 'wait' mà máy nghe 'wet': gọi đúng lỗi nguyên âm đôi → đơn, ghi vào lịch sử", async ({ page }) => {
  await page.addInitScript(mockWet);
  await page.addInitScript(seed);
  await open(page, "Nguyên âm đôi");
  await page.evaluate(async () => {
    const { RENDER, setMode } = await import("/src/ui/play.js");
    setMode("drill");
    document.querySelector("#app").innerHTML = `<div class="card" id="card"></div>`;
    RENDER.word({ type: "word", d: ["wait", "/weɪt/", "đợi", 1], cat: "diph", w: "diph" }, document.querySelector("#card"), () => {});
  });
  await page.locator("#mic").click();
  await expect(page.locator("#fb")).toContainText("Nguyên âm đôi");
  const log = await page.evaluate(() => window.__pq.store.save.errLog);
  expect(log.length).toBe(1);
  expect(log[0].key).toBe("Nguyên âm đôi → đơn");
  expect(log[0].word).toBe("wait");
});

test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("🌊 thế giới và màn nghe phân biệt không còn chữ tiếng Việt", async ({ page }) => {
    await page.addInitScript(seed);
    await open(page, "Diphthongs");
    expect(await leftovers(page)).toEqual([]);
    await page.locator('button[data-s="listen"]').click();
    await expect(page.locator(".opt").first()).toBeVisible();
    expect(await leftovers(page)).toEqual([]);
  });
});
