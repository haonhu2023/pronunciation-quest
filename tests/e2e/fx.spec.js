import { test, expect } from "@playwright/test";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { mockBrowserSR } from "./mocks.js";

const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 520, streak: 5, diag: "2026-11-01",
    skill: { final: 68, th: 40, lrn: 75, vowel: 60 }, hist: [{ d: "2026-11-01", skill: { final: 50 } }, { d: "2026-11-20", skill: { final: 68 } }],
    badges: { first_diag: "2026-11-01" } }));
};

test("Vẹt Mo chào trên bản đồ và nhận xét sau khi đọc; công tắc âm thanh/rung được lưu", async ({ page }) => {
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(mockBrowserSR);
  await page.addInitScript(seed);
  await page.goto("/");
  await expect(page.locator(".mo.greet")).toContainText("Chuỗi 5 ngày");
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="words"]').click();
  await page.locator("#mic").click();
  await expect(page.locator("#fb .mo .bubble")).not.toBeEmpty();
  await page.locator('nav button[data-go="set"]').click();
  await page.locator("#sfx").uncheck();
  await page.reload();
  await page.locator('nav button[data-go="set"]').click();
  await expect(page.locator("#sfx")).not.toBeChecked();
  await expect(page.locator("#vib")).toBeChecked();
  expect(errors).toEqual([]);
});

test("Chia sẻ thành tích: tạo ảnh PNG 1080×1350", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  await page.locator('nav button[data-go="prof"]').click();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("#share").click()]);
  const file = path.join(os.tmpdir(), `pq-share-${Date.now()}.png`);
  await dl.saveAs(file);
  const buf = fs.readFileSync(file);
  expect(buf.subarray(1, 4).toString()).toBe("PNG");
  expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1080, 1350]);
  if (process.env.PQ_SHARE_OUT) fs.copyFileSync(file, process.env.PQ_SHARE_OUT);
});
