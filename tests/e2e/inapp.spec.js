// Mở app trong trình duyệt nhúng của Facebook, Zalo…: nhắc sang Chrome/Safari trước khi người dùng mất công.
import { test, expect } from "@playwright/test";

test.describe("Facebook trên Android", () => {
  test.use({ userAgent: "Mozilla/5.0 (Linux; Android 14; SM-A546E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/470.0;]" });
  test("thẻ nhắc có nút mở Chrome, chép link; ẩn được", async ({ page }) => {
    await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("chặn")); });
    await page.goto("/");
    await expect(page.locator("#inapp")).toContainText("Facebook");
    await expect(page.locator("#ia-open")).toHaveAttribute("href", /^intent:\/\/[\d.]+:\d+\/#Intent;.*com\.android\.chrome/);
    await page.locator("#ia-copy").click(); // bị chặn chép: hiện địa chỉ để tự chép
    await expect(page.locator("#ia-url")).toBeVisible();
    await page.locator("#ia-x").click();
    await expect(page.locator("#inapp")).toHaveCount(0);
    await expect(page.locator("#ob-try")).toBeVisible();
  });
});
test.describe("Zalo trên iPhone", () => {
  test.use({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS/500" });
  test("chỉ cách mở Safari, không nhắc thêm vào màn hình chính", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#inapp")).toContainText("Safari");
    await expect(page.locator("#ia-open")).toHaveCount(0);
    await expect(page.locator("#bar")).toBeHidden();
  });
});
test("trình duyệt thường không có thẻ nhắc", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#ob-try")).toBeVisible();
  await expect(page.locator("#inapp")).toHaveCount(0);
});
