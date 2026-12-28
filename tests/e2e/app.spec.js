import { test, expect } from "@playwright/test";
import { goTo } from "./nav.js";
import os from "node:os";
import path from "node:path";
import { mockBrowserSR, noSR, mockAzureSDK } from "./mocks.js";

// Trả lời 1 câu bất kỳ: bấm lựa chọn đầu, hoặc đọc qua micro giả
async function answer(page) {
  const card = page.locator("#card");
  await expect(card).toBeVisible();
  if (await page.locator(".opt").count()) await page.locator(".opt").first().click();
  else if (await page.locator("#ck").count()) { await page.locator(".wtap").first().click(); await page.locator("#ck").click(); } // câu "nhấn câu"
  else await page.locator("#mic").click();
  const next = page.locator("#nx");
  await expect(next).toBeVisible();
  await next.click();
}
async function doDiag(page) {
  await page.locator("#go-diag").click();
  await page.locator("#start").click();
  for (let k = 0; k < 24; k++) await answer(page);
  await page.locator("#dmore").click(); // kết luận ngắn trước, bảng số sau nút này
  await expect(page.locator(".tile").first()).toBeVisible();
}

test("kiểm tra đầu vào → hồ sơ → lộ trình, tiến độ còn sau khi tải lại", async ({ page }) => {
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(mockBrowserSR);
  await page.goto("/");
  await doDiag(page);
  await expect(page.locator("h2")).toContainText("kết quả kiểm tra");
  await expect(page.locator(".tile")).toHaveCount(12);
  await page.locator("#map").click();
  await expect(page.locator(".world .badge")).toHaveCount(3);
  const xp = await page.locator("#st-xp").textContent();
  await page.reload();
  await expect(page.locator("#st-xp")).toHaveText(xp);
  await expect(page.locator(".world .badge")).toHaveCount(3);
  expect(errors).toEqual([]);
});

test("đọc từ: chẩn đoán lỗi từ nhận dạng của trình duyệt", async ({ page }) => {
  await page.addInitScript(mockBrowserSR);
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="words"]').click();
  await page.locator("#mic").click();
  await expect(page.locator("#fb")).toContainText("/100");
});

test("Azure: chấm từng âm và gọi tên lỗi /θ/ → /t/", async ({ page }) => {
  await page.addInitScript(noSR);
  await page.addInitScript(mockAzureSDK);
  await page.route("**/api/speech-token", (r) => r.fulfill({ json: { token: "fake", region: "southeastasia" } }));
  await page.addInitScript(() => {
    const s = { v: 3, xp: 0, streak: 0, last: "", prog: {}, skill: { th: 0 }, errs: {}, diag: "2026-11-22", ph: {} };
    localStorage.setItem("pq-save-v2", JSON.stringify(s)); // đi qua đường migrate
  });
  await page.goto("/");
  await expect(page.locator("#toast")).toContainText("Azure");
  await page.locator(".world", { hasText: "Âm TH" }).click();
  await page.locator('button[data-s="words"]').click();
  await page.locator("#mic").click();
  await expect(page.locator(".azbadge")).toBeVisible();
  await expect(page.locator(".ph").first()).toBeVisible();
  const word = await page.locator(".bigword").textContent();
  if (/th/i.test(word)) await expect(page.locator("#fb")).toContainText("/θ/ nghe giống /t/");
});

test("dữ liệu bản cũ (localStorage v2) được chuyển sang", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("pq-save-v2", JSON.stringify({ xp: 202, streak: 4, last: "2026-11-22", prog: {}, skill: { final: 50 }, errs: {}, diag: "2026-11-22" }));
    }
  });
  await page.goto("/");
  await expect(page.locator("#st-xp")).toHaveText("202");
  await expect(page.locator(".world .badge").first()).toBeVisible();
});

test("sao lưu: xuất, xóa, nhập lại", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("pq-save-v2", JSON.stringify({ xp: 345, streak: 2, last: "", prog: {}, skill: {}, errs: {}, diag: "" }));
    }
  });
  await page.goto("/");
  await expect(page.locator("#st-xp")).toHaveText("345");
  await goTo(page, "set");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("#exp").click()]);
  // Đường dẫn ASCII: Chromium không nhận file khi đường dẫn có tiếng Việt (thư mục test-results đặt theo tên test)
  const file = path.join(os.tmpdir(), `pq-backup-${Date.now()}.json`);
  await dl.saveAs(file);
  await page.locator("#wipe").click();
  await expect(page.locator("#st-xp")).toHaveText("0");
  await page.locator("#imp").setInputFiles(file);
  await expect(page.locator("#dst")).toContainText("345 XP");
  await page.reload();
  await expect(page.locator("#st-xp")).toHaveText("345");
});

test("PWA: có manifest, cài được service worker và chơi được khi offline", async ({ page, context }) => {
  await page.goto("/");
  const manifest = await page.evaluate(async () => (await fetch(document.querySelector('link[rel=manifest]').href)).json());
  expect(manifest.icons.some((i) => i.sizes === "512x512")).toBeTruthy();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // để trang do service worker điều khiển
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".world").first()).toBeVisible();
  await page.locator('.world[data-i="0"]').click();
  await expect(page.locator(".tipbox").first()).toBeVisible();
  await context.setOffline(false);
});

test("giao diện điện thoại không bị tràn ngang", async ({ page }) => {
  await page.addInitScript(mockBrowserSR);
  await page.goto("/");
  for (const go of ["home", "diag", "prof", "res", "set"]) {
    await goTo(page, go);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), go).toBeTruthy();
  }
});

test("câu nghe hiện nhãn giọng vùng và tốc độ (nghe nhiều giọng)", async ({ page }) => {
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="listen"]').click();
  await expect(page.locator("#vlab")).toHaveText(/^🎧 Giọng Anh-.+ · (chậm|vừa|nhanh)$/);
  await page.locator("#sl").click();
  await expect(page.locator("#vlab")).toContainText("rất chậm");
});
