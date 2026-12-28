// 🛠️ Sửa câu sai: chọn sai được giải thích, đọc to câu đúng, câu sai được hỏi lại, lưu lại sau khi tải trang.
import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";

const seed = (lang) => {
  if (!localStorage.getItem("pq-save-v3")) localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 0, diag: "2026-11-20", skill: { final: 30 }, settings: { onboarded: true, lang } }));
};
test("🛠️ một lượt 5 câu: sai câu đầu, đọc to, làm lại cuối buổi, sổ câu đã gặp", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed, "vi");
  await page.goto("/");
  await page.locator("#go-usage").click();
  await expect(page.locator("#usn")).toHaveText("làm đúng 0/40 câu");
  await expect(page.locator(".recap")).toHaveCount(0); // chưa gặp câu nào: không lộ đáp án
  await page.locator("#usgo").click();
  await expect(page.locator(".want")).toHaveText("Mình rất thích cái này.");
  await page.locator('.opt[data-k="bad"]').click();
  await expect(page.locator(".use")).toContainText("Trước động từ dùng “really”");
  await expect(page.locator(".use .w-ok")).toHaveText("really");
  await expect(page.locator(".use .w-bad")).toHaveText("very");
  await expect(page.locator(".opt").first()).toBeHidden();
  await page.locator("#say").click(); // đọc to câu đúng: đọc đạt cũng không xóa được lỗi chọn sai
  await page.locator("#mic").click();
  await expect(page.locator("#fb .score")).toHaveText("100/100");
  await page.locator("#nx").click();
  for (let k = 0; k < 4; k++) { await page.locator('.opt[data-k="ok"]').click(); await page.locator("#nx").click(); }
  await expect(page.locator("#app")).toContainText("Làm lại câu sai 1/1");
  await page.locator('.opt[data-k="ok"]').click(); await page.locator("#nx").click();
  await expect(page.locator(".recap")).toContainText("đã sửa được");
  await page.locator("#back").click();
  await page.reload();
  await page.locator("#go-usage").click();
  await expect(page.locator(".rcp")).toHaveCount(5);
  await page.locator("#bk").click();
  await expect(page.locator("#go-quick")).toBeVisible();
});
for (const [lang, title, want, why] of [["es", "Corrige la frase", "Me gusta mucho.", "Delante de un verbo"], ["en", "Fix the sentence", null, "before a verb"]])
  test(`giao diện ${lang}: nghĩa và lý do đúng ngôn ngữ`, async ({ page }) => {
    await page.addInitScript(seed, lang);
    await page.goto("/");
    await expect(page.locator("#go-usage")).toContainText(title);
    await page.locator("#go-usage").click(); await page.locator("#usgo").click();
    if (want) await expect(page.locator(".want")).toHaveText(want); else await expect(page.locator(".want")).toHaveCount(0);
    await page.locator('.opt[data-k="ok"]').click();
    await expect(page.locator(".use")).toContainText(why);
  });
