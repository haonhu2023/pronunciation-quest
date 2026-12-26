import { test, expect } from "@playwright/test";

const seed = (page) => page.addInitScript(() => localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, diag: "2026-12-20", skill: { th: 30 }, settings: { onboarded: true } })));
// Máy nghe lần lượt các câu trong window.__say; hết thì nghe đúng chữ trên màn hình. window.__hold: giữ micro mở để xem màn "Đang nghe"
const sr = (page, say) => page.addInitScript((say) => {
  window.__say = say;
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() { const w = window.__say.shift() ?? document.querySelector(".bigword,.sent").textContent; const go = () => (window.__hold ? setTimeout(go, 20) : this.onresult({ results: [[{ transcript: w }]] })); setTimeout(go, 30); }
  };
}, say);
const run = (page, item) => page.evaluate(async ({ type, text, cat }) => {
  const { play } = await import("/src/ui/play.js"), { WORLDS } = await import("/src/data/worlds.js");
  const d = type === "word" ? WORLDS.find((w) => w.id === cat).words.find((x) => x[0] === text) : [text, "nghĩa"];
  play({ items: [{ type, d, cat, w: cat }], onExit() {}, onFinish() { document.querySelector("#app").innerHTML = "<h2>XONG</h2>"; } });
}, item);

test("🔧 Đọc sai: có cách tự kiểm, và lời nhắc còn nguyên trong lúc đọc lại", async ({ page }) => {
  await seed(page); await sr(page, ["tink"]);
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
  await run(page, { type: "word", text: "think", cat: "th" });
  await page.locator("#mic").click();
  await expect(page.locator(".fix .cue")).toContainText("đầu lưỡi ló ra giữa hai hàm răng");
  await expect(page.locator(".fix svg")).toHaveCount(1);
  await page.evaluate(() => { window.__hold = true; });
  await page.locator("#rt").click(); // một chạm: micro mở luôn
  await expect(page.locator("#fb")).toContainText("Đang nghe"); await expect(page.locator("#fb .cue")).toContainText("đầu lưỡi");
  await page.evaluate(() => { window.__hold = false; });
  await expect(page.locator("#fb .score.good")).toBeVisible();
  await expect(page.locator(".fix")).toHaveCount(0);
});
test("🐢 Sai một từ trong câu: nghe chậm đúng từ đó, không phải cả câu", async ({ page }) => {
  await seed(page); await sr(page, ["I tink we are late now"]);
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
  await page.evaluate(() => { window.__spoken = []; const f = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__spoken.push(u.text); f(u); }; });
  await run(page, { type: "sent", text: "I think they lost the brown keys", cat: "th" });
  await page.locator("#mic").click();
  await expect(page.locator(".fixsay")).toContainText("think");
  await page.locator(".fixsay").click();
  expect(await page.evaluate(() => window.__spoken.at(-1))).toBe("think");
});
