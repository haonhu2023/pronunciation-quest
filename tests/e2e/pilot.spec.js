import { test, expect } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { mockPerfectSR } from "./mocks.js";
import { readZip, textOf } from "../../src/engine/zip.js";

const save = (page, dl) => { const f = path.join(os.tmpdir(), `pq-${Date.now()}-${dl.suggestedFilename()}`); return dl.saveAs(f).then(() => f); };

test("thí điểm: tham gia bằng mã (không tên), xuất báo cáo ẩn danh, thu bài đọc 10 câu ra file .zip", async ({ page }) => {
  test.setTimeout(90_000);
  page.on("dialog", (d) => d.accept());
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(() => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), diag: "2026-11-20",
    skill: { th: 40 }, hist: [{ d: "2026-11-20", skill: { th: 40 } }], settings: { onboarded: true } })); } });
  await page.goto("/");
  await page.locator('nav button[data-go="set"]').click();
  await page.locator("#pcode").fill("Nguyễn Văn A");
  await page.locator("#pconsent").check();
  await page.locator("#pjoin").click();
  await expect(page.locator("#pst")).toContainText("Không dùng tên");
  await page.locator("#pcode").fill("l10a-07");
  await page.locator("#pjoin").click();
  await expect(page.locator("#pilot h3")).toContainText("L10A-07");

  // Chơi 1 câu để có nhật ký ngày, rồi xuất báo cáo
  await page.locator('nav button[data-go="home"]').click();
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="words"]').click();
  await page.locator("#mic").click();
  await page.locator("#nx").click();
  await page.locator("#bk").click(); await page.locator("#bk").click();
  await page.locator('nav button[data-go="set"]').click();
  const [d1] = await Promise.all([page.waitForEvent("download"), page.locator("#pexp").click()]);
  expect(d1.suggestedFilename()).toMatch(/^pq-baocao-L10A-07-\d{4}-\d\d-\d\d\.json$/);
  const repFile = await save(page, d1);
  const rep = JSON.parse(fs.readFileSync(repFile, "utf8"));
  expect(rep.kind).toBe("pq-pilot-report");
  expect(rep.daylog[0].answers).toBe(1);
  expect(rep.settings).toBeUndefined();

  // Thu bài đọc (micro giả của Chromium; nhận dạng giả đọc đúng từng câu)
  await page.locator("#prec").click();
  await expect(page.locator("#astart")).toBeDisabled();
  await page.locator("#acons").check();
  await page.locator("#astart").click();
  for (let k = 0; k < 10; k++) {
    await page.locator("#rec").click();
    await page.waitForTimeout(300);
    await page.locator("#rec").click({ force: true }); // dừng ghi
    await expect(page.locator("#fb")).toContainText("Máy chấm: 100/100");
    await page.locator("#nx").click();
  }
  await expect(page.locator("h2")).toHaveText("✅ Xong bài đọc!");
  const [d2] = await Promise.all([page.waitForEvent("download"), page.locator("#dl").click()]);
  const zipFile = await save(page, d2);
  const files = readZip(fs.readFileSync(zipFile));
  const man = JSON.parse(textOf(files.find((f) => f.name === "manifest.json").data));
  expect(man.kind).toBe("pq-pilot-audio");
  expect(man.code).toBe("L10A-07");
  expect(man.items).toHaveLength(10);
  expect(man.items.every((it) => it.score === 100 && it.scorer === "browser")).toBeTruthy();
  // Mỗi bản ghi là file âm thanh hợp lệ (WebM bắt đầu bằng mã EBML 1A 45 DF A3)
  for (const it of man.items) {
    const data = files.find((f) => f.name === it.file).data;
    expect(Buffer.from(data.subarray(0, 4)).toString("hex")).toBe("1a45dfa3");
    expect(data.length).toBeGreaterThan(200);
  }

  // Vòng đầy đủ: giáo viên mở pilot.html và nạp đúng 2 file học sinh vừa xuất
  await page.goto("/pilot.html");
  await page.locator("#files").setInputFiles([repFile, zipFile]);
  await expect(page.locator("#loadmsg")).toContainText("Đang có 1 báo cáo, 1 bài đọc");
  await expect(page.locator("#cohort h2")).toContainText("1 người");
  await expect(page.locator(".rate")).toHaveCount(10);
  await expect(page.locator(".rate audio").first()).toHaveAttribute("src", /^blob:/);
});
