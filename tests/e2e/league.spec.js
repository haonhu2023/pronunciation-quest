// v3.19: 🏆 Giải đấu tuần — thẻ ở màn chính, bảng xếp hạng 20 người, tổng kết khi sang tuần mới (một lần).
import { test, expect } from "@playwright/test";

const seed = (extra = {}) => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 5000, streak: 3, diag: "2026-11-10", settings: { onboarded: true }, ...extra }));
};
const save = (page) => page.evaluate(() => window.__pq.store.save);

test("🏆 Sang tuần mới: tổng kết, lên giải, nhận xu đúng một lần; bấm Đã xem thì ẩn", async ({ page }) => {
  await page.addInitScript(seed, { shop: { coins: 0, earned: 0, owned: {}, equip: {}, shield: 0, init: "2026-01-01" }, league: { week: "2026-W01", tier: 1, base: 0, seed: 7 } });
  await page.goto("/");
  const card = page.locator(".lgcard");
  await expect(card).toContainText("Giải Vàng");
  await expect(page.locator("#lg-last")).toContainText("hạng 1/20");
  await expect(page.locator("#lg-last")).toContainText("+50");
  await expect(page.locator("#st-coins")).toContainText("50");
  await page.waitForFunction(() => window.__pq?.store?.save);
  expect((await save(page)).league.best).toBe(2);
  await page.locator("#lg-ok").click();
  await expect(page.locator("#lg-last")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".lgcard")).toBeVisible();
  await expect(page.locator("#lg-last")).toHaveCount(0);
  await expect(page.locator("#st-coins")).toContainText("50");
});

test("🏆 Bảng xếp hạng: 20 người, dòng của bạn nổi bật, đối thủ ảo ghi rõ 🤖", async ({ page }) => {
  await page.addInitScript(seed, {});
  await page.goto("/");
  await expect(page.locator(".lgcard")).toContainText("Giải Đồng");
  await page.locator("#go-league").click();
  await expect(page.locator(".lgrow")).toHaveCount(20);
  await expect(page.locator(".lgrow.you")).toHaveCount(1);
  await expect(page.locator(".lgtable")).toContainText("🤖");
  await expect(page.locator("#app")).toContainText("không phải người thật");
  await page.locator("#bk").click();
  await expect(page.locator(".lgcard")).toBeVisible();
});
