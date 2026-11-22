import { test, expect } from "@playwright/test";
import { mockBrowserSR } from "./mocks.js";

const seed = () => {
  if (sessionStorage.getItem("seeded")) return;
  sessionStorage.setItem("seeded", "1");
  localStorage.setItem("pq-save-v2", JSON.stringify({ xp: 0, streak: 0, last: "", prog: {}, skill: { th: 0 }, errs: {}, diag: "2026-11-20" }));
};

test("từ đọc sai quay lại trong 'Ôn hôm nay' vào ngày hôm sau", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-22T09:00:00") });
  await page.addInitScript(mockBrowserSR); // micro giả đọc TH thành T → các từ có "th" bị chấm thấp
  await page.addInitScript(seed);
  await page.goto("/");
  await expect(page.locator("#go-review")).toHaveText("📅 Ôn hôm nay"); // chưa có thẻ đến hạn

  // Chơi màn "Đọc từ" của thế giới TH
  await page.locator(".world", { hasText: "Âm TH" }).click();
  await page.locator('button[data-s="words"]').click();
  const missed = [];
  for (let k = 0; k < 6; k++) {
    const w = await page.locator(".bigword").textContent();
    await page.locator("#mic").click();
    await expect(page.locator("#nx")).toBeVisible();
    const score = parseInt(await page.locator("#fb .score").textContent());
    if (score < 75) missed.push(w);
    await page.locator("#nx").click();
  }
  expect(missed.length).toBeGreaterThan(0);
  await page.locator("#back").click();
  await page.locator("#bk").click();
  await expect(page.locator("#go-review")).toHaveText("📅 Ôn hôm nay"); // hôm nay vẫn chưa đến hạn

  // Sang ngày hôm sau: các từ đọc sai đến hạn và được ôn trước
  await page.clock.setSystemTime(new Date("2026-11-23T08:00:00"));
  await page.reload();
  await expect(page.locator("#go-review")).toContainText(`${missed.length} thẻ`);
  await page.locator("#go-review").click();
  const first = await page.locator(".bigword").textContent();
  expect(missed).toContain(first);
});
