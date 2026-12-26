// Nút Quay lại của Android (và vuốt cạnh trên iPhone) phải lùi một màn trong app, chỉ thoát khi đang ở bản đồ.
import { test, expect } from "@playwright/test";

const open = async (page) => {
  await page.addInitScript(() => localStorage.getItem("pq-save-v3") || localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 10, diag: "2026-12-20", settings: { onboarded: true } })));
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
};
const back = (page) => page.evaluate(() => history.back());
const atHome = (page) => expect(page.locator("#go-quick")).toBeVisible();

test("Quay lại: đang chơi level → Đường đi → bản đồ → thoát app", async ({ page }) => {
  await open(page);
  await page.locator("#go-path").click();
  await page.locator(".pnode.cur").click();
  await expect(page.locator("#card")).toBeVisible();
  await back(page);
  await expect(page.locator(".pnode.cur")).toBeVisible();
  await back(page);
  await atHome(page);
  await page.waitForTimeout(150);
  await page.goBack(); // ở bản đồ: rời app thật
  expect(page.url()).toBe("about:blank");
});
test("Quay lại: về bản đồ bằng nút trong app thì không phải bấm Quay lại thừa; đi nhiều màn liền không kẹt", async ({ page }) => {
  await open(page);
  for (const g of ["set", "prof", "home", "set", "home", "prof"]) await page.locator(`nav button[data-go="${g}"]`).click();
  await back(page);
  await atHome(page);
  await page.locator('nav button[data-go="set"]').click();
  await page.locator('nav button[data-go="home"]').click();
  await page.waitForTimeout(150);
  await page.goBack();
  expect(page.url()).toBe("about:blank");
});
test("Quay lại: sau khi tải lại trang ở màn con vẫn đúng; mở Hướng dẫn rồi quay về app", async ({ page }) => {
  await open(page);
  await page.locator('nav button[data-go="set"]').click();
  await page.reload(); await page.waitForFunction(() => window.__pq);
  await atHome(page);
  await page.locator('nav button[data-go="set"]').click();
  await page.locator('a[href="guide.html"]').click();
  await expect(page).toHaveTitle(/Hướng dẫn/);
  await page.goBack();
  await page.waitForFunction(() => window.__pq);
  await expect(page.locator("#app .card").first()).toBeVisible();
});
