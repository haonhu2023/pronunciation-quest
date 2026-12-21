// Giao diện Tây Ban Nha / Bồ Đào Nha (Brazil) / Indonesia: tự chọn theo ngôn ngữ của máy, không sót chữ tiếng Việt.
import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";

// Chỉ chữ riêng của tiếng Việt (á é ó ã… cũng có trong tiếng Tây Ban Nha/Bồ Đào Nha)
const VI_ONLY = /[ăđơưạảẹẻẽịỉĩọỏụủũỳỷỹỵắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựìòù]/i;
const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 120, streak: 4, diag: "2026-11-20", skill: { final: 60, lrn: 40, th: 30 },
    prog: { final: { listen: 2, words: 1, sent: 1 } }, errs: { "Bỏ âm cuối": 3, "TH → T": 2 } }));
};
const leftovers = async (page) => { await page.waitForFunction(() => window.__pq); return page.evaluate((re) => document.body.innerText.split("\n").filter((l) => new RegExp(re, "i").test(l) && !/Tiếng Việt/.test(l)), VI_ONLY.source); };

for (const [locale, lang, map, quick] of [["es-ES", "es", "🗺️ Mapa", "▶️"], ["pt-BR", "pt", "🗺️ Mapa", "▶️"], ["id-ID", "id", "🗺️ Peta", "▶️"]]) {
  test.describe(`máy ${locale}`, () => {
    test.use({ locale });
    test("lần đầu mở: giao diện đúng ngôn ngữ, chọn được trong Cài đặt", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("nav")).toContainText(map);
      expect(await leftovers(page)).toEqual([]);
      await page.locator("#ob-skip").click();
      await page.locator('nav button[data-go="set"]').click();
      await expect(page.locator(`input[name=lang][value="${lang}"]`)).toBeChecked();
    });
    test("các màn hình chính không còn chữ tiếng Việt", async ({ page }) => {
      await page.addInitScript(mockPerfectSR);
      await page.addInitScript(seed);
      await page.goto("/");
      await expect(page.locator("#go-quick")).toContainText(quick);
      expect(await leftovers(page)).toEqual([]);
      for (const go of ["prof", "res", "set", "diag"]) {
        await page.locator(`nav button[data-go="${go}"]`).click();
        await expect(page.locator("#app h2").first()).toBeVisible();
        expect(await leftovers(page), go).toEqual([]);
      }
    });
  });
}

test.describe("đổi ngôn ngữ trong Cài đặt", () => {
  test.use({ locale: "vi-VN" });
  test("chọn Bahasa Indonesia thì tải lại bằng tiếng Indonesia", async ({ page }) => {
    await page.addInitScript(seed);
    await page.goto("/");
    await page.locator('nav button[data-go="set"]').click();
    await page.locator('input[name=lang][value="id"]').check();
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await expect(page.locator("nav")).toContainText("🗺️ Peta");
  });
});
