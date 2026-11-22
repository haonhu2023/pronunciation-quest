import { test, expect } from "@playwright/test";
import { mockBrowserSR } from "./mocks.js";

test("đọc sai TH → bấm 'Xem khẩu hình' → thấy hình /θ/ (đúng) cạnh /t/ (đang đọc)", async ({ page }) => {
  await page.addInitScript(mockBrowserSR); // micro giả đọc TH thành T
  await page.addInitScript(() => localStorage.setItem("pq-save-v2", JSON.stringify({ xp: 0, skill: { th: 0 }, diag: "2026-11-20" })));
  await page.goto("/");
  await page.locator(".world", { hasText: "Âm TH" }).click();
  // Màn thế giới có thư viện khẩu hình các âm trọng tâm
  await expect(page.locator(".mgallery .mfig")).toHaveCount(4);
  await page.locator('button[data-s="words"]').click();
  await page.locator("#mic").click();
  const btn = page.locator(".mbtn").first();
  await expect(btn).toBeVisible();
  await btn.click();
  const figs = page.locator(".mbox .mfig").first().locator("xpath=..").locator(".mfig");
  await expect(figs.first()).toContainText("Âm đúng /");
  // Lỗi thay âm (TH → T) có thêm hình "Bạn đang đọc"; lỗi nuốt âm cuối chỉ có hình âm đúng
  const diag = await page.locator(".diag").first().textContent();
  if (/TH → [TDSFZ]/.test(diag)) {
    await expect(figs).toHaveCount(2);
    await expect(figs.nth(1)).toContainText("Bạn đang đọc /");
  } else {
    await expect(figs).toHaveCount(1);
    await expect(figs.first()).toContainText(/Âm đúng \/(θ|ð)\//); // âm cuối thật của từ TH, không phải /t/
  }
  await expect(figs.nth(0).locator("svg")).toBeVisible();
  await btn.click();
  await expect(page.locator(".mbox").first()).toBeHidden();
});
