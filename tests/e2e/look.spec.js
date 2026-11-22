import { test, expect } from "@playwright/test";

const bg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const DARK = "rgb(15, 23, 42)", LIGHT = "rgb(241, 245, 249)";

test("giao diện theo máy: hệ thống sáng thì nền sáng", async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: "light" });
  const page = await ctx.newPage();
  await page.goto("/");
  expect(await bg(page)).toBe(LIGHT);
  await ctx.close();
});

test("chọn Sáng/Tối và Chữ lớn trong Cài đặt, giữ sau khi tải lại", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await bg(page)).toBe(DARK);
  await page.locator('nav button[data-go="set"]').click();
  await page.locator('input[name=theme][value="light"]').check();
  expect(await bg(page)).toBe(LIGHT);
  await page.locator('input[name=text][value="large"]').check();
  await page.reload();
  expect(await bg(page)).toBe(LIGHT);
  await expect(page.locator("html")).toHaveAttribute("data-text", "large");
  expect(await page.evaluate(() => document.querySelector('meta[name="theme-color"]').content)).toBe("#ffffff");
  // Cỡ chữ lớn không gây tràn ngang trên điện thoại
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
});
