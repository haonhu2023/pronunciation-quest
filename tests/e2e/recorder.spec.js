import { test, expect } from "@playwright/test";
import { mockBrowserSR, noSR } from "./mocks.js";

async function openWords(page) {
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="words"]').click();
}
async function recordAndCheck(page) {
  await page.locator("#recb").click();
  await expect(page.locator("#recb")).toHaveText("⏹ Dừng ghi");
  await page.waitForTimeout(800);
  const t0 = Date.now();
  await page.locator("#recb").click({ force: true }); // dừng tay (nút đang nhấp nháy nên bỏ qua chờ đứng yên)
  const wave = page.locator("canvas.wave");
  await expect(wave).toBeVisible({ timeout: 10_000 });
  expect(Date.now() - t0, "bấm dừng phải dừng ngay, không chờ hết 4 giây").toBeLessThan(2500);
  await expect(page.locator("#recb")).toHaveText("🎙️ Ghi lại");
  // Dạng sóng thật sự được vẽ (có điểm ảnh khác trong suốt)
  const drawn = await wave.evaluate((c) => c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0));
  expect(drawn).toBeTruthy();
  // Nghe lại giọng mình
  await page.locator("#pme").click();
  await expect.poll(() => page.locator("#myv").evaluate((a) => a.currentTime > 0 || a.ended)).toBe(true);
  await expect(page.locator("#pab")).toBeVisible();
}

test("ghi âm so sánh: chỉ mở sau khi chấm, ghi xong có dạng sóng và nghe lại được", async ({ page }) => {
  await page.addInitScript(mockBrowserSR);
  await openWords(page);
  await expect(page.locator("#shadow")).toBeHidden();
  await page.locator("#mic").click();
  await expect(page.locator("#nx")).toBeVisible();
  await expect(page.locator("#shadow")).toBeVisible();
  await recordAndCheck(page);
});

test("không có nhận dạng giọng nói: ghi âm có sẵn ngay để tự đánh giá", async ({ page }) => {
  await page.addInitScript(noSR);
  await openWords(page);
  await expect(page.locator("#shadow")).toBeVisible();
  await recordAndCheck(page);
  await page.locator('[data-self="75"]').click();
  await expect(page.locator("#fb .score")).toHaveText("75/100");
});
