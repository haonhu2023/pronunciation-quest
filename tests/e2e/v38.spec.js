// v3.8: nói cho máy phân biệt cặp từ, báo cáo tuần, luyện đúng lỗi của tôi.
import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";

const seed = (extra = {}) => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, streak: 3, diag: "2026-11-10", skill: { final: 60, lrn: 40, vb: 30 }, settings: { onboarded: true }, ...extra }));
};
const renderPair = (page, d, cat) => page.evaluate(async ([d, cat]) => {
  const { RENDER } = await import("/src/ui/play.js");
  document.querySelector("#app").innerHTML = `<div class="card" id="card"></div>`;
  window.__done = null;
  RENDER.pairsay({ type: "pairsay", d, cat, w: cat }, document.querySelector("#card"), (s) => (window.__done = s));
}, [d, cat]);

test("🎯 Nói cho máy phân biệt: đọc đúng cả hai từ thì 100 điểm", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed);
  await page.goto("/");
  await page.waitForFunction(() => window.__pq && window.__pq.store.save);
  await renderPair(page, ["ship", "sheep", "/ʃɪp/", "/ʃiːp/", 1], "vowel");
  await expect(page.locator(".pairw")).toContainText("ship");
  await page.locator("#mic").click();
  await expect(page.locator(".score")).toHaveText("100/100");
  await expect(page.locator(".pairres")).toContainText("ship → “ship”");
  await page.locator("#nx").click();
  expect(await page.evaluate(() => window.__done)).toBe(100);
});

test("🎯 Đọc very như berry: nửa đó 0 điểm, gọi đúng lỗi V → B và có khẩu hình", async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { setTimeout(() => this.onresult({ results: [[{ transcript: "berry berry" }]] }), 30); }
    };
  });
  await page.addInitScript(seed);
  await page.goto("/");
  await page.waitForFunction(() => window.__pq && window.__pq.store.save);
  await renderPair(page, ["very", "berry", "/ˈveri/", "/ˈberi/", 1], "vb");
  await page.locator("#mic").click();
  await expect(page.locator(".score")).toHaveText("50/100");
  await expect(page.locator("#fb")).toContainText("người nghe sẽ không biết bạn muốn nói từ nào");
  await expect(page.locator(".diag", { hasText: "V → B" })).toBeVisible();
  await page.locator(".mbtn").click();
  await expect(page.locator(".mcompare svg")).toHaveCount(2);
  await expect(page.locator(".acccard.crash")).toContainText("berry");
  const errs = await page.evaluate(() => JSON.parse(localStorage.getItem("pq-save-v3")).errs);
  expect(errs["V → B"]).toBe(1);
});

test("🩺 Luyện đúng lỗi của tôi: gợi ý trên bản đồ, 8 câu thuộc đúng thế giới, xong thì tổng kết", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed, { errs: { "V → B": 5, "TH → T": 2 } });
  await page.goto("/");
  await expect(page.locator(".drill")).toContainText("V → B");
  await expect(page.locator(".drill")).toContainText("5 lần");
  await page.locator("#go-drill").click();
  const cats = new Set();
  for (let k = 0; k < 8; k++) {
    await expect(page.locator("p.sub", { hasText: `Câu ${k + 1}/8` })).toBeVisible();
    const it = await page.evaluate(() => window.__pq.lastItem);
    cats.add(it.cat);
    if (it.type === "listen") { const t = await page.evaluate(() => window.__pq.lastTarget); await page.locator(`.opt[data-w="${t}"]`).click(); }
    else await page.locator("#mic").click();
    await page.locator("#nx").click();
  }
  expect([...cats].sort()).toEqual(["th", "vb"]);
  await expect(page.locator("h2")).toHaveText("🎯 Xong bài luyện lỗi!");
  await page.locator("#back").click();
  await page.locator('nav button[data-go="prof"]').click();
  await expect(page.locator("#go-drill")).toBeVisible();
});

test("📈 Thẻ tuần trước hiện vào thứ Hai, số liệu đúng, tải được ảnh; Hồ sơ có nút Tuần này", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-23T09:00:00") }); // thứ Hai
  await page.addInitScript(seed, {
    daylog: [{ d: "2026-11-12", secs: 120, answers: 4, correct: 2, modes: {} }, { d: "2026-11-17", secs: 600, answers: 20, correct: 15, modes: {} },
      { d: "2026-11-20", secs: 300, answers: 10, correct: 9, modes: {} }],
    hist: [{ d: "2026-11-10", skill: { th: 30 } }, { d: "2026-11-20", skill: { th: 45 } }]
  });
  await page.goto("/");
  const w = page.locator(".week");
  await expect(w).toContainText("Tuần trước của bạn");
  await expect(w).toContainText("16/11 – 22/11");
  await expect(w).toContainText("2/7");
  await expect(w).toContainText("15′");
  await expect(w).toContainText("80% đúng");
  await expect(w).toContainText("Âm TH");
  await expect(w.locator(".dl.up").first()).toBeVisible();
  const dl = page.waitForEvent("download");
  await page.locator("#wshare").click();
  expect((await dl).suggestedFilename()).toBe("tuan-nay-cua-minh.png");
  await page.locator('nav button[data-go="prof"]').click();
  await page.locator("#week").click();
  await expect(page.locator(".week")).toContainText("7 ngày qua của bạn");
});

test.describe("tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("câu nói cặp từ và thẻ tuần không còn chữ tiếng Việt", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-11-23T09:00:00") });
    await page.addInitScript(mockPerfectSR);
    await page.addInitScript(seed, { daylog: [{ d: "2026-11-20", secs: 300, answers: 10, correct: 9, modes: {} }], errs: { "V → B": 5 } });
    await page.goto("/");
    const vi = () => page.evaluate(() => /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(document.querySelector("#app").innerText));
    await expect(page.locator(".week")).toContainText("Your last week");
    await expect(page.locator(".drill")).toContainText("Practise my own errors");
    expect(await vi()).toBe(false);
    await renderPair(page, ["fan", "pan", "/fæn/", "/pæn/", 1], "vb");
    await page.locator("#mic").click();
    await expect(page.locator(".score")).toHaveText("100/100");
    expect(await vi()).toBe(false);
  });
});
