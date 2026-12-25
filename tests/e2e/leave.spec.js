// Rời màn chơi giữa chừng bằng thanh điều hướng: không còn gì chạy ngầm (đồng hồ, giọng mẫu, kết quả micro).
import { test, expect } from "@playwright/test";

const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 50, diag: "2026-11-20", settings: { onboarded: true } }));
};
const open = async (page) => { await page.addInitScript(seed); await page.goto("/"); await page.waitForFunction(() => window.__pq); };

test("⚡ Tốc độ: rời màn rồi chơi ván mới, ván cũ không chen vào", async ({ page }) => {
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.clock.install();
  await open(page);
  await page.locator("#go-speed").click();
  await page.clock.runFor(40_000);
  await page.locator('nav button[data-go="set"]').click();
  await page.clock.runFor(1000);
  expect(errs).toEqual([]);
  await page.locator('nav button[data-go="home"]').click();
  await page.locator("#go-speed").click();
  await page.clock.runFor(30_000); // ván cũ đã quá 60 giây, ván mới mới 30 giây
  await expect(page.locator("#opts .opt")).toHaveCount(2);
  await page.clock.runFor(31_000);
  await expect(page.locator("#again")).toBeVisible();
  expect(errs).toEqual([]);
});

test("🎤 rời màn khi micro đang nghe: kết quả bị bỏ, không ghi lỗi", async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { window.__fire = () => this.onresult({ results: [[{ transcript: "tin" }]] }); } };
  });
  await open(page);
  await page.evaluate(async () => (await import("/src/ui/screens.js")).startStage(0, "words"));
  await page.locator("#mic").click();
  await page.locator('nav button[data-go="set"]').click();
  const before = await page.evaluate(() => JSON.stringify(window.__pq.store.save.errs || {}));
  await page.evaluate(async () => { window.__fire(); await new Promise((r) => setTimeout(r, 50)); });
  expect(await page.evaluate(() => JSON.stringify(window.__pq.store.save.errs || {}))).toBe(before);
});

test("🔊 rời màn ngay khi câu vừa hiện: giọng mẫu không tự phát", async ({ page }) => {
  await open(page);
  const spoken = await page.evaluate(async () => {
    let n = 0; speechSynthesis.speak = () => { n++; };
    const s = await import("/src/ui/screens.js");
    s.startStage(0, "listen"); s.settings();
    await new Promise((r) => setTimeout(r, 450));
    return n;
  });
  expect(spoken).toBe(0);
});

for (const locale of ["en-US", "es-ES"]) {
  test.describe(`máy ${locale}`, () => {
    test.use({ locale });
    test("màn Trọng âm không hiện nghĩa tiếng Việt", async ({ page }) => {
      await open(page);
      await page.evaluate(async () => {
        const { WORLDS } = await import("/src/data/worlds.js"), s = await import("/src/ui/screens.js");
        s.startStage(WORLDS.findIndex((w) => w.cat === "stress"), "stress");
      });
      await expect(page.locator("#card .bigword")).toBeVisible();
      await expect(page.locator("#card .vi")).toHaveText("");
    });
  });
}

test("màn hẹp 320px: mỗi số liệu trên đầu trang nằm gọn một dòng, không tràn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 3200, streak: 12, coins: 900, diag: "2026-11-20", settings: { onboarded: true, lang: "es" } })));
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
  const r = await page.evaluate(() => ({ hs: [...document.querySelectorAll(".stats > *")].map((e) => e.offsetHeight), over: document.documentElement.scrollWidth - innerWidth }));
  expect(Math.max(...r.hs)).toBeLessThan(40);
  expect(r.over).toBeLessThanOrEqual(0);
});

test("tải mô hình xong khi đang ở màn khác thì không kéo về Cài đặt; quay lại giữa chừng thấy tiến độ", async ({ page }) => {
  let release;
  const gate = new Promise((r) => (release = r));
  await page.route("https://huggingface.co/**", async (r) => { await gate; await r.abort(); });
  await page.addInitScript(() => localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 10, diag: "2026-12-20", settings: { onboarded: true } })));
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
  await page.locator('nav button[data-go="set"]').click();
  await page.locator("#ldl").click();
  await page.locator('nav button[data-go="home"]').click();
  await page.locator('nav button[data-go="set"]').click();
  await expect(page.locator("#lpg")).toBeVisible();
  await expect(page.locator("#ldl")).toBeDisabled();
  await page.locator('nav button[data-go="home"]').click();
  release();
  await expect(page.locator("#toast")).toContainText("❌");
  await expect(page.locator("#go-quick")).toBeVisible();
  await page.locator('nav button[data-go="set"]').click();
  await expect(page.locator("#ldl")).toBeEnabled();
});

const manualSR = () => {
  window.__sr = [];
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() { window.__sr.push("start"); }
    stop() { window.__sr.push("stop"); setTimeout(() => this.onresult({ results: [[{ transcript: document.querySelector(".bigword").textContent }]] }), 20); }
    abort() { window.__sr.push("abort"); }
  };
  window.__said = 0;
  speechSynthesis.speak = (u) => { window.__said++; setTimeout(() => u.onend && u.onend(), 5); };
};
test("micro: bấm lần nữa thì chốt câu; đang nghe thì không phát mẫu; rời màn thì tắt micro", async ({ page }) => {
  await page.addInitScript(manualSR);
  await open(page);
  await page.evaluate(async () => (await import("/src/ui/screens.js")).startStage(0, "words"));
  await page.waitForTimeout(400);
  await page.locator("#mic").click();
  const said = await page.evaluate(() => window.__said);
  await page.locator("#pl").click();
  expect(await page.evaluate(() => window.__said)).toBe(said);
  await page.locator("#mic").dispatchEvent("click"); // nút đang nhấp nháy (đổi kích thước): click() sẽ chờ mãi
  await expect(page.locator("#fb .score")).toContainText("100");
  await page.locator("#mic").click();
  await page.locator('nav button[data-go="set"]').click();
  await expect.poll(() => page.evaluate(() => window.__sr.join())).toBe("start,stop,start,abort");
});
test("micro: trình duyệt im lặng không trả kết quả thì sau hạn chờ nút dùng lại được", async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(manualSR);
  await open(page);
  await page.evaluate(async () => (await import("/src/ui/screens.js")).startStage(0, "words"));
  await page.locator("#mic").click();
  await page.clock.runFor(21_000);
  await expect(page.locator("#mic")).not.toHaveClass(/rec/);
  await expect(page.locator("#fb")).toContainText("Không nghe rõ");
});
