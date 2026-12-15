import { test, expect } from "@playwright/test";
import { mockPerfectSR, mockAzureSDK } from "./mocks.js";

// Có cả nhận dạng của trình duyệt và Azure (giả lập)
async function setup(page, save) {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(mockAzureSDK);
  await page.route("**/api/speech-token", (r) => r.fulfill({ json: { token: "fake", region: "southeastasia" } }));
  await page.addInitScript((s) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), ...s })); } }, save);
  await page.goto("/");
  await expect(page.locator("#toast")).toContainText("Azure");
}
const openWords = async (page) => { await page.locator('.world[data-i="0"]').click(); await page.locator('button[data-s="words"]').click(); };

test("nhóm đã vững: chấm bằng trình duyệt; bấm 'Chấm kỹ' thì lần sau Azure chấm từng âm và trừ 1 lượt", async ({ page }) => {
  await setup(page, { diag: "2026-11-20", skill: { final: 85 } });
  await openWords(page);
  await page.locator("#mic").click();
  await expect(page.locator("#fb .score")).toBeVisible();
  await expect(page.locator(".azbadge")).toHaveCount(0);
  await page.locator("#deep").click();
  await page.locator("#mic").click();
  await expect(page.locator(".azbadge")).toBeVisible();
  await expect(page.locator(".ph").first()).toBeVisible();
  await page.locator("#bk").click(); await page.locator("#bk").click();
  await page.locator('nav button[data-go="set"]').click();
  await expect(page.locator(".card", { hasText: "Giới hạn lượt" })).toContainText("Hôm nay đã dùng 1 lượt");
});

test("nhóm còn yếu: Azure chấm ngay; hết hạn mức thì tự lùi về trình duyệt", async ({ page }) => {
  await setup(page, { diag: "2026-11-20", skill: { final: 30 }, settings: { azLimit: 1 } });
  await openWords(page);
  await page.locator("#mic").click();
  await expect(page.locator(".azbadge")).toBeVisible();
  await page.locator("#nx").click();
  await page.locator("#mic").click();  // đã dùng 1/1 lượt
  await expect(page.locator("#fb .score")).toBeVisible();
  await expect(page.locator(".azbadge")).toHaveCount(0);
  await expect(page.locator("#deep")).toHaveCount(0);
});

test("bài kiểm tra đầu vào dùng Azure cho câu đọc", async ({ page }) => {
  await setup(page, { skill: {} });
  await page.locator("#go-diag").click();
  await page.locator("#start").click();
  // Câu hỏi bị xáo trộn: có câu chọn đáp án (.opt), câu "Nhấn câu" (chạm từ rồi #ck) và câu đọc (#mic)
  const anyQ = page.locator("#mic, .opt, #ck").first();
  for (let k = 0; k < 30; k++) {
    await expect(anyQ).toBeVisible();
    if (await page.locator("#mic").count()) {
      await page.locator("#mic").click();
      await expect(page.locator(".azbadge")).toBeVisible();
      return;
    }
    if (await page.locator("#ck").count()) await page.locator("#ck").click();
    else await page.locator(".opt").first().click();
    await page.locator("#nx").click();
  }
  throw new Error("không gặp câu đọc nào");
});
