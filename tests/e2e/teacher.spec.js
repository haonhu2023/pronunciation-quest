import { test, expect } from "@playwright/test";
import { makeZip } from "../../src/engine/zip.js";

const report = (exported, answers) => ({ name: `r-${answers}.json`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify({
  kind: "pq-pilot-report", v: 1, code: "A1", joined: "2026-11-01", exported, hist: [], errs: {}, daylog: [{ d: "2026-11-01", secs: 60, answers, correct: 1, modes: {} }] })) });
const reading = (created, score) => ({ name: `z-${score}.zip`, mimeType: "application/zip", buffer: Buffer.from(makeZip([
  { name: "manifest.json", data: JSON.stringify({ kind: "pq-pilot-audio", v: 1, code: "A1", created, items: [{ i: 1, file: "01.webm", text: "I think so", cat: "th", scorer: "browser", score }] }) },
  { name: "01.webm", data: new Uint8Array([1, 2, 3]) }])) });

test("bảng giáo viên: giữ báo cáo mới nhất bất kể thứ tự chọn file; bài đọc trước/sau là hai lần riêng, điểm nghe không lẫn", async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem("pq-ratings")) localStorage.setItem("pq-ratings", JSON.stringify({ "A1/01.webm": 3 })); });
  await page.goto("/pilot.html");
  await page.locator("#files").setInputFiles([report("2026-11-29T03:00:00Z", 99), report("2026-11-10T03:00:00Z", 11)]);
  await expect(page.locator("#loadmsg")).toContainText("bỏ qua");
  await expect(page.locator("#ptable tbody tr")).toHaveCount(1);
  await expect(page.locator("#ptable tbody tr td").nth(4)).toHaveText("99");

  await page.locator("#files").setInputFiles([reading("2026-11-01T03:00:00Z", 40)]);
  await expect(page.locator(".rate")).toHaveCount(1);
  await expect(page.locator(".rate input:checked")).toHaveValue("3"); // điểm chấm từ bản cũ của trang vẫn còn
  await page.locator("#files").setInputFiles([reading("2026-11-29T03:00:00Z", 90)]);
  await expect(page.locator(".rate")).toHaveCount(2);
  await expect(page.locator(".rate input:checked")).toHaveCount(1);
  await page.locator(".rate").nth(1).locator("input[value='8']").check({ force: true });
  await expect(page.locator(".rate").nth(0).locator("input:checked")).toHaveValue("3");
  await expect(page.locator(".rate").nth(1).locator("input:checked")).toHaveValue("8");
  await page.locator("#files").setInputFiles([reading("2026-11-29T03:00:00Z", 90)]); // nạp lại đúng file đó: không nhân đôi
  await expect(page.locator(".rate")).toHaveCount(2);
});
