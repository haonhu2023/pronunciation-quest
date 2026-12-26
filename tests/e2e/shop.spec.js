// v3.18: 🪙 Xu và cửa hàng — quà chào mừng, mua/đeo trang phục Mo, giao diện đường đi, khiên Boss, xu từ level.
import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";

const ORDER = ["final", "ending", "cluster", "lrn", "sh", "vowel", "vb", "th", "stress", "rhythm", "diph", "voice"];
const seed = (extra = {}) => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, streak: 3, diag: "2026-11-10", settings: { onboarded: true }, ...extra }));
};
const save = (page) => page.evaluate(() => window.__pq.store.save);
const RICH = { shop: { coins: 400, earned: 400, owned: {}, equip: {}, shield: 0, init: "2026-12-01" }, path: { order: ORDER } };

test("🪙 Người chơi cũ nhận quà chào mừng theo sao; nút xu trên đầu trang mở cửa hàng", async ({ page }) => {
  await page.addInitScript(seed, { path: { order: ORDER, stars: { 1: 3, 2: 2 } } });
  await page.goto("/");
  await expect(page.locator("#st-coins")).toContainText("60"); // 50 + 2 × 5 sao
  await page.locator("#st-coins").click();
  await expect(page.locator("#app h2")).toContainText("Cửa hàng");
  await expect(page.locator(".coinbal")).toContainText("60");
  await expect(page.locator('[data-buy="mo_crown"]')).toBeDisabled();
  await expect(page.locator('.sitem[data-id="mo_crown"]')).toContainText("Còn thiếu 240 xu");
  await page.locator("#bk").click();
  await expect(page.locator(".pathcard")).toBeVisible();
  // Tải lại trang: không nhận quà lần nữa
  await page.reload();
  await expect(page.locator("#st-coins")).toContainText("60");
});

test("🪙 Mua mũ cho Mo: trừ xu, đeo ngay, Mo trên trang chính đội mũ; bỏ đeo được", async ({ page }) => {
  await page.addInitScript(seed, RICH);
  await page.goto("/");
  await page.locator("#st-coins").click();
  await page.locator('[data-buy="mo_cap"]').click();
  await expect(page.locator("#st-coins")).toContainText("340");
  await expect(page.locator('.sitem[data-id="mo_cap"] [data-unequip]')).toContainText("Đang đeo");
  await expect(page.locator(".mo .outfit").first()).toHaveText("🎓");
  await page.locator("#bk").click();
  await expect(page.locator(".mo.greet .outfit")).toHaveText("🎓");
  await page.locator("#st-coins").click();
  await page.locator('.sitem[data-id="mo_cap"] [data-unequip]').click();
  await expect(page.locator(".mo .outfit")).toHaveCount(0);
  const s = await save(page);
  expect(s.shop.owned.mo_cap).toBeTruthy();
  expect(s.shop.equip.outfit).toBeUndefined();
});

test("🪙 Giao diện Đường chinh phục: mua Biển thì đường đi đổi màu", async ({ page }) => {
  await page.addInitScript(seed, RICH);
  await page.goto("/");
  await page.locator("#go-path").click();
  await expect(page.locator(".pwrap")).toHaveAttribute("data-pt", "");
  await page.locator("#p-shop").click();
  await page.locator('[data-buy="th_sea"]').click();
  await page.locator("#bk").click();
  await expect(page.locator(".pwrap")).toHaveAttribute("data-pt", "sea");
});

test("🛡️ Khiên Boss: vào trận tự dùng 1 khiên, trận có 4 khiên", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed, { ...RICH, prog: { final: { listen: 1, words: 1, sent: 1 } } });
  await page.goto("/");
  await page.locator("#st-coins").click();
  await page.locator('[data-buy="shield"]').click();
  await expect(page.locator('.sitem[data-id="shield"]')).toContainText("1/3");
  await page.locator("#bk").click();
  await page.locator('.world[data-i="0"]').click();
  await page.locator("#boss").click();
  await expect(page.locator(".shields")).toHaveText("🛡️🛡️🛡️🛡️");
  expect((await save(page)).shop.shield).toBe(0);
});

test("🪙 Qua level được xu, hiện ở màn kết quả", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed, RICH);
  await page.goto("/");
  await page.locator("#go-level-n").click();
  for (let k = 0; k < 5; k++) {
    await expect(page.locator("p.sub", { hasText: new RegExp(`Câu ${k + 1}/5`) })).toBeVisible();
    const it = await page.evaluate(() => window.__pq.lastItem);
    if (it.type === "listen") { const t = await page.evaluate(() => window.__pq.lastTarget); await page.locator(`.opt[data-w="${t}"]`).click(); }
    else await page.locator("#mic").click();
    await page.locator("#nx").click();
  }
  await expect(page.locator(".presult")).toContainText("🪙");
  expect((await save(page)).shop.coins).toBeGreaterThan(400);
});

test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("🪙 cửa hàng bằng tiếng Anh, không tràn ngang", async ({ page }) => {
    await page.addInitScript(seed, RICH);
    await page.goto("/");
    await page.locator("#st-coins").click();
    await expect(page.locator("#app h2")).toContainText("Shop");
    await expect(page.locator('.sitem[data-id="mo_phones"]')).toContainText("Headphones");
    const vi = await page.evaluate(() => (document.querySelector("#app").innerText.match(/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/gi) || []).length);
    expect(vi).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});
