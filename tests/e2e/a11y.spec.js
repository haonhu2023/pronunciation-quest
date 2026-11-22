import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";

test("hướng dẫn lần đầu: 3 bước, chỉ hiện một lần; 'Kiểm tra ngay' có ở mọi bước", async ({ page }) => {
  await page.goto("/");
  const ob = page.locator(".onboard");
  await expect(ob).toContainText("Vẹt Mo");
  await expect(ob.locator("#go-diag")).toBeVisible();
  await ob.locator("#ob-next").click();
  await expect(ob).toContainText("Vì sao cần micro");
  await ob.locator("#ob-next").click();
  await expect(ob).toContainText("4 phút kiểm tra");
  await expect(ob.locator(".dots i.on")).toHaveCount(1);
  await ob.locator("#ob-done").click();
  await expect(page.locator(".onboard")).toHaveCount(0);
  await expect(page.locator(".card.hero")).toContainText("Bắt đầu bằng bài kiểm tra đầu vào");
  await page.reload();
  await expect(page.locator(".onboard")).toHaveCount(0);
});

test("chơi bằng bàn phím: 1/2 chọn, Enter tiếp tục, Space bấm micro", async ({ browser }) => {
  // Máy tính (chuột + bàn phím) để thấy dòng gợi ý phím
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(mockPerfectSR);
  await page.goto("/");
  await page.locator("#ob-skip").click();
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="listen"]').click();
  for (let k = 0; k < 5; k++) {
    const target = await page.evaluate(() => window.__pq.lastTarget);
    const words = await page.locator(".opt").evaluateAll((els) => els.map((e) => e.dataset.w));
    await page.keyboard.press(String(words.indexOf(target) + 1));
    await expect(page.locator("#fb .score")).toHaveText("✅ Chính xác!");
    await expect(page.locator(".keys")).toBeVisible(); // đã dùng bàn phím thì hiện gợi ý phím
    await page.keyboard.press("Enter");
  }
  await expect(page.locator("h2")).toHaveText("Xuất sắc! 🎉");
  await page.locator("#back").click();
  await page.locator('button[data-s="words"]').click();
  await expect(page.locator("#card")).toBeFocused();
  await page.keyboard.press(" ");
  await expect(page.locator("#fb .score")).toHaveText("100/100");
  await page.keyboard.press("Enter");
  await expect(page.locator("p.sub").first()).toContainText("Câu 2/6");
  await ctx.close();
});
