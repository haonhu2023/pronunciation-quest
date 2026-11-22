import { test, expect } from "@playwright/test";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

test("nút Cài app hiện khi trình duyệt cho phép, bấm thì gọi hộp thoại cài; đóng thì không hiện lại", async ({ page }) => {
  await page.goto("/");
  const fire = () => page.evaluate(() => {
    const e = new Event("beforeinstallprompt", { cancelable: true });
    e.prompt = () => { window.__prompted = (window.__prompted || 0) + 1; };
    e.userChoice = Promise.resolve({ outcome: "accepted" });
    dispatchEvent(e);
  });
  await fire();
  await expect(page.locator("#bar")).toContainText("Cài Pronunciation Quest");
  await page.locator("#bar-ok").click();
  expect(await page.evaluate(() => window.__prompted)).toBe(1);
  await fire();
  await page.locator("#bar-x").click();
  await expect(page.locator("#bar")).toBeHidden();
  await page.reload();
  await fire();
  await expect(page.locator("#bar")).toBeHidden();
});

test("có bản service worker mới thì hiện 'Có bản mới', bấm Tải lại thì trang dùng bản mới", async ({ page }) => {
  // Server riêng cho test này để đổi được nội dung sw.js (lần kiểm tra cập nhật không đi qua page.route)
  const original = fs.readFileSync(new URL("../../sw.js", import.meta.url), "utf8");
  let version = original;
  const { resolveStatic } = await import("../../server.js");
  const srv = http.createServer((req, res) => {
    const p = new URL(req.url, "http://x").pathname;
    if (p === "/sw.js") { res.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-cache" }); return res.end(version); }
    const f = resolveStatic(p);
    if (!f) { res.writeHead(404); return res.end(); }
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml" }[path.extname(f)];
    res.writeHead(200, { "Content-Type": type || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${srv.address().port}/`;
  try {
    await page.goto(base);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    await expect(page.locator("#bar")).toBeHidden(); // lần đầu cài: không báo bản mới
    version = original.replace(/const VERSION = "[^"]+"/, 'const VERSION = "pq-test-new"');
    await page.evaluate(() => window.__pq.checkUpdate());
    await expect(page.locator("#bar")).toContainText("Có bản mới", { timeout: 10_000 });
    await Promise.all([page.waitForEvent("load"), page.locator("#bar-ok").click()]);
    await expect.poll(() => page.evaluate(async () => (await caches.keys()).join())).toBe("pq-test-new");
  } finally { srv.close(); }
});

test("trang hướng dẫn: mở từ Cài đặt, có đủ mục, theo giao diện đã chọn, không tràn ngang", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), settings: { theme: "light", onboarded: true } })));
  await page.goto("/");
  await page.locator('nav button[data-go="set"]').click();
  await page.locator('a[href="guide.html"]').click();
  await expect(page).toHaveTitle(/Hướng dẫn/);
  for (const id of ["hoc-sinh", "giao-vien", "thi-diem", "rieng-tu"]) await expect(page.locator(`#${id} h3`)).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(241, 245, 249)");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
});
