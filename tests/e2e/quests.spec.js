import { test, expect } from "@playwright/test";

test("thẻ Hôm nay: nhiệm vụ cập nhật khi chơi, xong màn thì có huy hiệu, mục tiêu phút đổi được", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-22T09:00:00") });
  await page.addInitScript(() => {
    if (sessionStorage.seeded) return;
    sessionStorage.seeded = 1;
    // Nhiệm vụ hôm nay cố định để test: qua 1 màn, trả lời đúng 10 câu, ghi âm 3 lần
    localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 0, diag: "2026-11-20", skill: { final: 30 },
      quests: { d: "2026-11-22", bonus: false, list: [
        { id: "stage", metric: "stage", goal: 1, prog: 0, done: false, text: "Qua 1 màn bất kỳ (≥ 1 sao)" },
        { id: "correct", metric: "correct", goal: 10, prog: 0, done: false, text: "Trả lời đúng 10 câu" },
        { id: "record", metric: "record", goal: 3, prog: 0, done: false, text: "Ghi âm so sánh với mẫu 3 lần" }] } }));
  });
  await page.goto("/");
  await expect(page.locator(".today .quests li")).toHaveCount(3);
  await expect(page.locator(".today .goal")).toContainText("Mục tiêu 5 phút");

  // Chơi màn "Nghe & phân biệt" của thế giới đầu: luôn bấm đáp án được tô xanh sau khi chọn sai/đúng
  await page.locator('.world[data-i="0"]').click();
  await page.locator('button[data-s="listen"]').click();
  for (let k = 0; k < 5; k++) {
    // Đáp án đúng chính là từ đang được phát; lấy qua lựa chọn đúng sau khi trả lời thử ở bản sao
    const target = await page.evaluate(() => window.__pq.lastTarget);
    await page.locator(`.opt[data-w="${target}"]`).click();
    await page.locator("#nx").click();
  }
  await expect(page.locator("#toast")).toContainText(/Nhiệm vụ|Huy hiệu/);
  await page.locator("#back").click();
  await page.locator("#bk").click();
  await expect(page.locator(".today .quests li.qdone")).toHaveCount(1);
  await expect(page.locator(".today .quests li").nth(1)).toContainText("5/10");

  await page.locator('nav button[data-go="prof"]').click();
  await expect(page.locator(".bdg.got", { hasText: "Bước đầu tiên" })).toBeVisible();

  await page.locator('nav button[data-go="set"]').click();
  await page.locator('input[name=goal][value="10"]').check();
  await page.locator('nav button[data-go="home"]').click();
  await expect(page.locator(".today .goal")).toContainText("Mục tiêu 10 phút");
});
