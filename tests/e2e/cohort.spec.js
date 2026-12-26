import { test, expect } from "@playwright/test";
import { goTo } from "./nav.js";
import fs from "node:fs";
import { makeZip } from "../../src/engine/zip.js";

const day = (n) => new Date(Date.UTC(2026, 10, 1 + n)).toISOString().slice(0, 10);
const log = (n, secs = 600, answers = 20) => ({ d: day(n), secs, answers, correct: 10, modes: {} });
const rep = (code, hist, daylog, exported = 28, errs = {}) => ({ app: "pronunciation-quest", kind: "pq-pilot-report", v: 1, version: "3.3.0",
  code, joined: day(0), exported: `${day(exported)}T00:00:00Z`, diag: day(0), hist, daylog, errs, ph: {}, streak: 1, activeDays: daylog.length });
const json = (name, o) => ({ name, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(o)) });
const REPORTS = [
  json("pq-baocao-A1.json", rep("A1", [{ d: day(0), skill: { final: 30, th: 40, lrn: 80 } }, { d: day(14), skill: { final: 50, th: 52, lrn: 78 } }], Array.from({ length: 10 }, (_, i) => log(i)), 28, { "Bỏ âm cuối": 5 })),
  json("pq-baocao-B2.json", rep("B2", [{ d: day(0), skill: { final: 20, th: 60 } }, { d: day(14), skill: { final: 35, th: 58 } }], [log(0, 300), log(1, 300)], 28, { "TH → T": 4 })),
  json("pq-baocao-C3.json", rep("C3", [{ d: day(0), skill: { final: 40 } }], [log(0), log(3)], 3)),
  { name: "ghi-chu.txt", mimeType: "text/plain", buffer: Buffer.from("không phải báo cáo") }
];
// Bài đọc giả: 10 câu, điểm máy giảm dần; "âm thanh" là vài byte (không cần phát được cho test)
const scores = [95, 90, 85, 80, 70, 65, 55, 45, 30, 20];
const manifest = { app: "pronunciation-quest", kind: "pq-pilot-audio", v: 1, code: "A1", created: "2026-11-15T00:00:00Z",
  items: scores.map((score, i) => ({ i: i + 1, file: `${String(i + 1).padStart(2, "0")}.webm`, text: `Câu số ${i + 1}`, cat: "final", w: "final", scorer: "browser", score, errs: [] })) };
const ZIP = { name: "pq-baidoc-A1.zip", mimeType: "application/zip", buffer: Buffer.from(makeZip([{ name: "manifest.json", data: JSON.stringify(manifest) },
  ...manifest.items.map((it) => ({ name: it.file, data: new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0]) }))])) };

test("pilot.html: tổng hợp báo cáo, biểu đồ trước/sau, chấm độ dễ hiểu và đề xuất ngưỡng, xuất CSV", async ({ page }) => {
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/pilot.html");
  await page.locator("#files").setInputFiles([...REPORTS, ZIP]);
  await expect(page.locator("#loadmsg")).toContainText("Đang có 3 báo cáo, 1 bài đọc");
  await expect(page.locator("#loadmsg")).toContainText("❌ ghi-chu.txt");
  await expect(page.locator("#cohort h2")).toContainText("3 người");
  const tile = (t) => page.locator(".tile", { hasText: t });
  await expect(tile("Giữ chân ngày 7").locator(".tv")).toHaveText("50%");   // C3 chưa đủ 7 ngày; A1 còn, B2 bỏ
  await expect(tile("Tăng ở 2 nhóm yếu nhất").locator(".tv")).toHaveText("+11.3"); // A1 +16, B2 (+15, −2)/2 = 6.5 → (16 + 6.5)/2 = 11.25 ≈ 11.3
  await expect(page.locator(".pl-chart g")).toHaveCount(3);                // final, th, lrn có điểm sau
  await expect(page.locator("#ptable tbody tr")).toHaveCount(3);
  const [csv] = await Promise.all([page.waitForEvent("download"), page.locator("#csv1").click()]);
  expect(fs.readFileSync(await csv.path(), "utf8")).toContain("A1,28,10,10,200,final+th,16");
  // Người nghe: 6 câu đầu dễ hiểu (7), 4 câu cuối khó hiểu (3)
  const rows = page.locator(".rate");
  await expect(rows).toHaveCount(10);
  for (let i = 0; i < 10; i++) await page.locator(`.rate >> nth=${i} >> .scale label >> nth=${i < 6 ? 6 : 2}`).click();
  await expect(page.locator("#agree")).toContainText("Đã chấm 10 câu");
  await expect(page.locator("#agree tr.best td").first()).toContainText("⭐");
  // Ngưỡng tốt nhất: 60 hoặc 65 (tách đúng 65|55); máy báo nhầm 0%
  await expect(page.locator("#agree")).toContainText(/Đề xuất ngưỡng (60|65)/);
  await page.reload();                                                     // điểm chấm được lưu
  await page.locator("#files").setInputFiles([ZIP]);
  await expect(page.locator(".rate input:checked")).toHaveCount(10);
  expect(errors).toEqual([]);
});

test.describe("tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("pilot.html và thẻ thí điểm bằng tiếng Anh, không sót chữ tiếng Việt (trừ câu đọc trong dữ liệu)", async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
    await page.goto("/pilot.html");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toHaveText("🧪 Pilot dashboard");
    await expect(page.locator('header a')).toHaveAttribute("href", "guide-en.html#pilot");
    await page.locator("#files").setInputFiles([...REPORTS.slice(0, 3), ZIP]);
    await expect(page.locator("#loadmsg")).toContainText("3 reports and 1 readings loaded");
    await expect(page.locator("#cohort h2")).toContainText("Overview · 3 people");
    await expect(page.locator("#cohort")).toContainText("Dropped final sound");
    await expect(page.locator("#rating h2")).toContainText("Rate intelligibility");
    const text = await page.evaluate(() => document.body.innerText.split("\n").filter((l) => !/Câu số/.test(l)).join("\n"));
    expect(text).not.toMatch(VI);
    expect(errors).toEqual([]);
    // Thẻ thí điểm trong Cài đặt của game
    await page.goto("/");
    await page.locator("#ob-skip").click();
    await goTo(page, "set");
    await expect(page.locator("#pilot > :is(h3, summary)")).toHaveText("🧪 Join a pilot study");
    await page.locator("#pcode").fill("EN-01");
    await page.locator("#pconsent").check();
    await page.locator("#pjoin").click();
    await expect(page.locator("#pilot > :is(h3, summary)")).toContainText("Pilot · code EN-01");
    const dl = page.waitForEvent("download");
    await page.locator("#pexp").click();
    expect((await dl).suggestedFilename()).toMatch(/^pq-report-EN-01-\d{4}-\d\d-\d\d\.json$/);
  });
});
