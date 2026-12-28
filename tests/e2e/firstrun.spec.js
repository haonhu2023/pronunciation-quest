// Người mới: kết quả kiểm tra có kết luận và một việc để làm; micro trục trặc thì luôn có lối đi tiếp.
import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";

const failSR = (err) => { window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { setTimeout(() => { this.onerror({ error: err }); this.onend && this.onend(); }, 20); } stop() {} abort() {} }; };
const seed = () => localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 0, diag: "2026-11-20", skill: { final: 30 }, settings: { onboarded: true } }));
const wordCard = async (page) => {
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
  await page.evaluate(async () => {
    const { play } = await import("/src/ui/play.js"), { WORLDS } = await import("/src/data/worlds.js");
    play({ items: [{ type: "word", d: WORLDS[0].words[0], cat: "final", w: WORLDS[0].id }], onExit() {}, onFinish: (s) => { document.querySelector("#app").textContent = "XONG " + s; } });
  });
};
test("🩺 làm xong bài kiểm tra: thấy nhóm nên sửa trước và một nút luyện ngay", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
  await page.locator("#go-diag").click(); await page.locator("#start").click();
  for (let k = 0; k < 24; k++) { // đọc đúng, còn câu chọn thì sai
    if (await page.locator("#mic").count()) await page.locator("#mic").click();
    else if (await page.locator(".wtap").count()) { await page.locator(".wtap").first().click(); await page.locator("#ck").click(); }
    else {
      const wrong = await page.evaluate(() => { const { lastItem: it, lastTarget } = window.__pq; return [...document.querySelectorAll(".opt")].findIndex((b) => (it.type === "listen" ? b.dataset.w !== lastTarget : it.type === "sort" ? b.dataset.o !== it.d[1] : b.dataset.k !== String(it.d[2]))); });
      await page.locator(".opt").nth(wrong).click();
    }
    await page.locator("#nx").click();
  }
  await expect(page.locator(".dfoc")).toHaveCount(3);
  await expect(page.locator("#dres")).toContainText("ước lượng");
  await expect(page.locator("#dgo")).toBeInViewport();
  await page.locator("#dmore").click();
  await expect(page.locator("#app h2").first()).toContainText("Hồ sơ phát âm");
});
test("🎙️ micro bị chặn: chỉ cách bật và vẫn qua được câu", async ({ page }) => {
  await page.addInitScript(failSR, "not-allowed"); await page.addInitScript(seed);
  await wordCard(page);
  await page.locator("#mic").click();
  await expect(page.locator("#fb")).toContainText("Quyền → Micro → Cho phép");
  await page.locator('#fb [data-self="75"]').click(); await page.locator("#nx").click();
  await expect(page.locator("#app")).toHaveText("XONG 75");
});
test("🎙️ không nghe rõ: lần đầu mời đọc lại, lần hai có lối tự đánh giá", async ({ page }) => {
  await page.addInitScript(failSR, "no-speech"); await page.addInitScript(seed);
  await wordCard(page);
  await page.locator("#mic").click();
  await expect(page.locator("#fb")).toContainText("Không nghe rõ");
  await expect(page.locator("#fb [data-self]")).toHaveCount(0);
  await page.locator("#mic").click();
  await expect(page.locator("#fb [data-self]")).toHaveCount(3);
});
