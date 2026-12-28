// 💬 Góp ý từ Cài đặt: gửi bằng bảng chia sẻ, hoặc chép khi máy không có; đóng bảng chia sẻ thì không mất chữ.
import { test, expect } from "@playwright/test";
const seed = () => { if (!localStorage.getItem("pq-save-v3")) localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 0, diag: "2026-11-20", skill: { final: 30 }, settings: { onboarded: true } })); };
const openIt = async (page) => { await page.goto("/"); await page.locator('nav button[data-go="set"]').click(); await page.locator("#fbset").click(); };

test("gửi qua bảng chia sẻ: có câu trả lời và thông tin kèm; bỏ chọn thì không kèm", async ({ page }) => {
  await page.addInitScript(seed);
  await page.addInitScript(() => { window.__sent = []; let n = 0; navigator.share = async (d) => { if (!n++) throw Object.assign(new Error(), { name: "AbortError" }); window.__sent.push(d.text); }; });
  await openIt(page);
  await page.locator("#fbgo").click(); // chưa viết gì
  expect(await page.evaluate(() => window.__sent.length)).toBe(0);
  await page.locator("#fb1").fill("Nút nhỏ quá");
  await page.locator("#fbgo").click(); // người dùng đóng bảng chia sẻ
  await expect(page.locator("#fb1")).toHaveValue("Nút nhỏ quá");
  await page.locator("#fbgo").click();
  await expect.poll(() => page.evaluate(() => window.__sent[0] || "")).toMatch(/Nút nhỏ quá[^]*\(v\d+\.\d+\.\d+ · vi/);
  await page.locator("#fbi").uncheck(); await page.locator("#fbgo").click();
  await expect.poll(() => page.evaluate(() => /\(v\d/.test(window.__sent[1] ?? "(v0"))).toBe(false);
  await page.locator("#bk").click();
  await expect(page.locator("#fbset")).toBeVisible();
});
test("máy không có bảng chia sẻ và chặn chép: hiện chữ để tự chép", async ({ page }) => {
  await page.addInitScript(seed);
  await page.addInitScript(() => { Object.defineProperty(navigator, "share", { value: undefined }); navigator.clipboard.writeText = () => Promise.reject(new Error("x")); });
  await openIt(page);
  await page.locator("#fb0").fill("Vui"); await page.locator("#fbgo").click();
  await expect(page.locator("#fbout")).toContainText("Vui");
});
