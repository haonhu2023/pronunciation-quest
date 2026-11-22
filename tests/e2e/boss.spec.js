import { test, expect } from "@playwright/test";
import { mockPerfectSR, mockGarbageSR } from "./mocks.js";

const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 0, diag: "2026-11-20", skill: { final: 60 },
    prog: { final: { listen: 2, words: 1, sent: 1 } } }));
};
async function openBoss(page) {
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await expect(page.locator(".bosscard")).toContainText("Quái Nuốt Âm");
  await page.locator("#boss").click();
  await expect(page.locator(".bossname")).toHaveText("Quái Nuốt Âm");
}
const read = async (page) => { await page.locator("#mic").click(); await page.locator("#nx").click(); };

test("Boss: đọc chuẩn 2 câu thì hạ boss, nhận huy hiệu và đánh dấu đã thắng", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed);
  await openBoss(page);
  await read(page);
  await expect(page.locator(".hp > i")).toHaveAttribute("style", /width:\s*50%/);
  await expect(page.locator(".bossbox")).toContainText("Gây 50 sát thương");
  await read(page);
  await expect(page.locator("h2")).toContainText("Đã hạ Quái Nuốt Âm");
  await expect(page.locator(".card")).toContainText("+100 XP");
  await page.locator("#back").click();
  await expect(page.locator(".bosscard")).toContainText("🏆");
  await page.locator('nav button[data-go="prof"]').click();
  await expect(page.locator(".bdg.got", { hasText: "Diệt boss đầu tiên" })).toBeVisible();
});

test("Boss: đọc sai 3 lần thì mất hết khiên và thua", async ({ page }) => {
  await page.addInitScript(mockGarbageSR);
  await page.addInitScript(seed);
  await openBoss(page);
  // Mỗi câu được đọc tối đa 2 lần trước khi tính điểm
  for (let k = 0; k < 3; k++) { await page.locator("#mic").click(); await page.locator("#rt").click(); await page.locator("#mic").click(); await page.locator("#nx").click(); }
  await expect(page.locator("h2")).toContainText("thắng lần này");
});

test("Boss khóa cho tới khi qua cả 3 màn", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), diag: "2026-11-20", prog: { final: { listen: 1 } } })));
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await expect(page.locator("#boss")).toBeDisabled();
});
