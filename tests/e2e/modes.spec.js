import { test, expect } from "@playwright/test";

const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 0, diag: "2026-11-20", skill: { final: 30 } }));
};

test("⚡ Tốc độ: combo nhân điểm, hết 60 giây thì lưu kỷ lục", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-22T09:00:00") });
  await page.addInitScript(seed);
  await page.goto("/");
  await page.locator("#go-speed").click();
  for (let k = 0; k < 6; k++) {          // 6 câu đúng liên tiếp: 1+1+2+2+2+3 = 11 điểm
    const t = await page.evaluate(() => window.__pq.lastTarget);
    await page.locator(`.opt[data-w="${t}"]`).click();
    await page.clock.runFor(400);
  }
  await expect(page.locator("#sc")).toHaveText("11 điểm");
  await expect(page.locator("#cb")).toHaveText("x3");
  await page.clock.runFor(61_000);
  await expect(page.locator("h2")).toHaveText("⚡ Hết giờ!");
  await expect(page.locator(".score")).toHaveText("11 điểm");
  await expect(page.locator(".card")).toContainText("Kỷ lục mới");
  await page.locator("#back").click();
  await expect(page.locator("#go-speed")).toContainText("kỷ lục 11");
});

test("❤️ Sinh tồn: sai 3 lần thì hết mạng; trả lời đúng được tính", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  await page.locator("#go-surv").click();
  const answer = async (right) => {
    const it = await page.evaluate(() => window.__pq.lastItem);
    let sel;
    if (it.type === "listen") { const t = await page.evaluate(() => window.__pq.lastTarget); sel = right ? `.opt[data-w="${t}"]` : `.opt:not([data-w="${t}"])`; }
    else if (it.type === "sort") sel = right ? `.opt[data-o="${it.d[1]}"]` : `.opt:not([data-o="${it.d[1]}"])`;
    else sel = right ? `.opt[data-k="${it.d[2]}"]` : `.opt:not([data-k="${it.d[2]}"])`;
    await page.locator(sel).first().click();
    await page.locator("#nx").click();
  };
  await answer(true); await answer(true);
  await expect(page.locator(".srow b")).toHaveText("2 câu");
  await answer(false);
  await expect(page.locator(".hearts")).toHaveText("❤️❤️🖤");
  await answer(false); await answer(false);
  await expect(page.locator("h2")).toHaveText("❤️ Hết mạng!");
  await expect(page.locator(".score")).toHaveText("Trụ được 2 câu");
});
