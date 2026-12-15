import { test, expect } from "@playwright/test";

test("hồ sơ: 8 thẻ tiến bộ, dòng 'tiến bộ nhiều nhất', bảng số liệu; bản đồ nhắc kiểm tra lại sau 14 ngày", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-22T09:00:00") });
  await page.addInitScript(() => {
    const all = (v) => ({ final: v, ending: v, cluster: v, lrn: v, sh: v, vowel: v, th: v, stress: v });
    localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 120, diag: "2026-11-01",
      skill: { ...all(60), final: 68 },
      hist: [{ d: "2026-11-01", skill: { ...all(60), final: 50 } }, { d: "2026-11-10", skill: { ...all(60), final: 61 } }, { d: "2026-11-21", skill: { ...all(60), final: 68 } }] }));
  });
  await page.goto("/");
  await expect(page.locator(".retest")).toContainText("Đã 21 ngày");
  await page.locator('nav button[data-go="prof"]').click();
  await expect(page.locator(".tile")).toHaveCount(12);
  await expect(page.locator(".best")).toContainText("Âm cuối +18 điểm kể từ 1/11");
  const finalTile = page.locator(".tile", { hasText: "Âm cuối" }).filter({ hasNotText: "thanh" });
  await expect(finalTile.locator(".tv")).toHaveText("68/100");
  await expect(finalTile.locator(".dl.up")).toHaveText("▲ +18");
  await expect(finalTile.locator(".spark path")).toHaveCount(1);
  await page.locator("details.tbl summary").click();
  await expect(page.locator(".htbl tbody tr")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
