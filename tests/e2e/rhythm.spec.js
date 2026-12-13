// v3.13: thế giới "Nhấn câu & nhịp điệu": mở khi qua Trọng âm từ, màn "Chạm từ được nhấn", chấm điểm, ghi lỗi.
import { test, expect } from "@playwright/test";

const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, streak: 3, diag: "2026-11-10", settings: { onboarded: true },
    skill: { stress: 60 }, prog: { stress: { stress: 1, words: 1, sent: 1 } } }));
};
const openFirstStage = async (page) => {
  await page.goto("/");
  await page.locator(".world", { hasText: /Nhấn câu|Sentence stress/ }).click();
  await page.locator('button[data-s="sstress"]').click();
  await expect(page.locator(".wtap").first()).toBeVisible();
};
const item = (page) => page.evaluate(() => window.__pq.lastItem);
const save = (page) => page.evaluate(() => window.__pq.store.save);
const leftovers = (page) => page.evaluate((re) => document.body.innerText.split("\n").filter((l) => new RegExp(re, "i").test(l) && !/Tiếng Việt/.test(l)), VI.source);

test("🥁 Thế giới mới mở sau Trọng âm từ; chạm đúng các từ nhấn thì 100 điểm, không ghi lỗi", async ({ page }) => {
  await page.addInitScript(seed);
  await openFirstStage(page);
  const it = await item(page);
  expect(it.type).toBe("sstress");
  for (const i of it.d[1]) await page.locator(`.wtap[data-i="${i}"]`).click();
  await expect(page.locator(`.wtap[data-i="${it.d[1][0]}"]`)).toHaveAttribute("aria-pressed", "true");
  await page.locator("#ck").click();
  await expect(page.locator("#fb .score")).toHaveText("100/100");
  await expect(page.locator("#fb .ipa")).toContainText(it.d[0].split(" ")[it.d[1][0]].toUpperCase());
  expect((await save(page)).errLog).toEqual([]);
  await expect(page.locator("#nx")).toBeVisible();
});

test("🥁 Chạm nhầm từ chức năng: điểm giảm, lỗi ghi kèm đúng từ, Mo nhắc từ đó", async ({ page }) => {
  await page.addInitScript(seed);
  await openFirstStage(page);
  const it = await item(page);
  const words = it.d[0].split(" ");
  const weak = words.findIndex((_, i) => !it.d[1].includes(i));   // một từ chức năng
  for (const i of it.d[1]) await page.locator(`.wtap[data-i="${i}"]`).click();
  await page.locator(`.wtap[data-i="${weak}"]`).click();
  await page.locator("#ck").click();
  const score = await page.locator("#fb .score").textContent();
  expect(parseInt(score)).toBeLessThan(100);
  await expect(page.locator(`.wtap[data-i="${weak}"]`)).toHaveClass(/bad/);
  const log = (await save(page)).errLog;
  expect(log.length).toBe(1);
  expect(log[0].key).toBe("Nhấn nhầm từ chức năng");
  expect(log[0].word).toBe(words[weak]);
  expect(Date.now() - log[0].ts).toBeLessThan(60_000);
  await page.locator("#nx").click();
  await expect(page.locator("p.sub", { hasText: "Câu 2/6" })).toBeVisible();
});

test("🥁 Không chạm gì rồi kiểm tra: bỏ sót từ nội dung, tô viền đứt, lỗi 'Bỏ nhấn từ nội dung'", async ({ page }) => {
  await page.addInitScript(seed);
  await openFirstStage(page);
  await page.locator("#ck").click();
  await expect(page.locator(".wtap.miss").first()).toBeVisible();
  expect((await save(page)).errLog[0].key).toBe("Bỏ nhấn từ nội dung");
});

test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("🥁 thế giới, màn nhấn câu và kết quả không còn chữ tiếng Việt", async ({ page }) => {
    await page.addInitScript(seed);
    await page.goto("/");
    await page.waitForFunction(() => window.__pq);
    await expect(page.locator(".world", { hasText: "Sentence stress & rhythm" })).toBeVisible();
    await page.locator(".world", { hasText: "Sentence stress & rhythm" }).click();
    expect(await leftovers(page)).toEqual([]);
    await page.locator('button[data-s="sstress"]').click();
    await expect(page.locator(".wtap").first()).toBeVisible();
    expect(await leftovers(page)).toEqual([]);
    await page.locator("#ck").click();
    await expect(page.locator("#fb .score")).toBeVisible();
    expect(await leftovers(page)).toEqual([]);
  });
});

test("🥁 Bàn phím: phím số bật/tắt từ, Enter kiểm tra rồi Enter tiếp tục", async ({ page }) => {
  await page.addInitScript(seed);
  await openFirstStage(page);
  const it = await item(page);
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  for (const i of it.d[1]) await page.keyboard.press(String(i + 1));
  await expect(page.locator(`.wtap[data-i="${it.d[1][0]}"]`)).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Enter");
  await expect(page.locator("#fb .score")).toHaveText("100/100");
  await page.keyboard.press("Enter");
  await expect(page.locator("p.sub", { hasText: "Câu 2/6" })).toBeVisible();
});
