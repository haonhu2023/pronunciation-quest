// v3.15: thế giới "Âm cuối hữu thanh – vô thanh": mở sau Nguyên âm đôi, nghe phân biệt cặp, lỗi cuối từ ghi đúng họ.
import { test, expect } from "@playwright/test";
// Micro giả luôn nghe thành "back" (người học đọc /g/ cuối thành /k/)
function mockBack() {
  window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { setTimeout(() => this.onresult({ results: [[{ transcript: "back" }]] }), 30); } };
}

const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, streak: 3, diag: "2026-11-10", settings: { onboarded: true },
    skill: { diph: 60 }, prog: { diph: { listen: 1, words: 1, sent: 1 } } }));
};
const leftovers = (page) => page.evaluate((re) => document.body.innerText.split("\n").filter((l) => new RegExp(re, "i").test(l) && !/Tiếng Việt/.test(l)), VI.source);
const open = async (page, name) => {
  await page.goto("/");
  await page.locator(".world", { hasText: name }).click();
};

test("🔔 Thế giới mới mở sau Nguyên âm đôi; nghe phân biệt chọn đúng thì qua", async ({ page }) => {
  await page.addInitScript(seed);
  await open(page, "Âm cuối hữu thanh");
  await page.locator('button[data-s="listen"]').click();
  const it = await page.evaluate(() => window.__pq.lastItem);
  expect(it.type).toBe("listen"); expect(it.cat).toBe("voice");
  const target = await page.evaluate(() => window.__pq.lastTarget);
  await page.locator(`.opt[data-w="${target}"]`).click();
  await expect(page.locator("#nx")).toBeVisible();
});

test("🔔 Đọc 'bag' mà máy nghe 'back': gọi đúng lỗi hữu thanh → vô thanh, ghi vào lịch sử", async ({ page }) => {
  await page.addInitScript(mockBack);
  await page.addInitScript(seed);
  await open(page, "Âm cuối hữu thanh");
  await page.evaluate(async () => {
    const { RENDER, setMode } = await import("/src/ui/play.js");
    setMode("drill");
    document.querySelector("#app").innerHTML = `<div class="card" id="card"></div>`;
    RENDER.word({ type: "word", d: ["bag", "/bæɡ/", "cái túi", 1], cat: "voice", w: "voice" }, document.querySelector("#card"), () => {});
  });
  await page.locator("#mic").click();
  await expect(page.locator("#fb")).toContainText("hữu thanh");
  const log = await page.evaluate(() => window.__pq.store.save.errLog);
  expect(log.length).toBe(1);
  expect(log[0].key).toBe("Âm cuối hữu thanh → vô thanh");
  expect(log[0].word).toBe("bag");
});

test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("🔔 thế giới và màn nghe phân biệt không còn chữ tiếng Việt", async ({ page }) => {
    await page.addInitScript(seed);
    await open(page, "Voiced & voiceless");
    expect(await leftovers(page)).toEqual([]);
    await page.locator('button[data-s="listen"]').click();
    await expect(page.locator(".opt").first()).toBeVisible();
    expect(await leftovers(page)).toEqual([]);
  });
});
