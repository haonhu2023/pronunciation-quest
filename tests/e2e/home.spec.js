// v3.22: trang chính gọn lại – một nút chính, nhiệm vụ bấm được, thế giới còn khóa gập lại, người bỏ qua kiểm tra vẫn chơi được.
import { test, expect } from "@playwright/test";
const seed = (o) => { if (!localStorage.getItem("pq-save-v3")) localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), settings: { onboarded: true }, ...o })); };
const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const Q = (id, metric, goal, cat) => ({ id, metric, goal, cat, prog: 0, done: false, text: id });

test("bấm nhiệm vụ là vào đúng chỗ; nhiệm vụ đã xong không bấm được", async ({ page }) => {
  await page.addInitScript(seed, { diag: day(), skill: { th: 20, lrn: 40 }, quests: { d: day(), bonus: false, list: [Q("speed", "speed15", 1), Q("weak", "correctCat", 5, "th"), { ...Q("review", "review", 1), prog: 1, done: true }] } });
  await page.goto("/");
  await expect(page.locator(".qgo")).toHaveCount(3);
  await expect(page.locator(".qgo").nth(2)).toBeDisabled();
  await page.locator(".qgo").nth(1).click();
  await expect(page.locator("#app h2").first()).toContainText("Âm TH");
  await page.locator("#bk").click();
  await page.locator(".qgo").nth(0).click();
  await expect(page.locator("#app")).toContainText("Tốc độ");
  await expect(page.locator(".world")).toHaveCount(0);
});
test("thế giới còn khóa được gập, mở ra vẫn xem được; Cơ sở có nút quay lại; menu một hàng trên điện thoại nhỏ", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(seed, { diag: day(), skill: { th: 20 } });
  await page.goto("/");
  await expect(page.locator(".world.locked").first()).toBeHidden();
  await page.locator("#shut summary").click();
  await expect(page.locator(".world.locked").first()).toBeVisible();
  const tops = await page.locator("nav button").evaluateAll((b) => b.map((x) => x.offsetTop));
  expect(tops).toHaveLength(3); expect(new Set(tops).size).toBe(1);
  await page.locator("#go-res").click();
  await expect(page.locator("h2").first()).toContainText("Cơ sở");
  await page.locator("#bk").click();
  await expect(page.locator("#go-quick")).toBeVisible();
});
test("bỏ qua bài kiểm tra vẫn có Đường chinh phục và trò chơi; làm kiểm tra sau thì đường xếp theo điểm yếu", async ({ page }) => {
  await page.addInitScript(seed, {});
  await page.goto("/");
  await expect(page.locator("#go-level-n")).toBeVisible();
  await expect(page.locator("#go-speed")).toBeVisible();
  const order = await page.evaluate(async () => {
    const G = await import("/src/engine/game.js"), P = await import("/src/engine/path.js"), s = G.store.save, before = [...P.chapterOrder(s)];
    s.diag = "2026-12-26"; for (const w of G.REAL) s.skill[w.cat] = 95; s.skill.th = 5;
    return { before, after: P.chapterOrder(s), th: G.REAL.find((w) => w.cat === "th").id };
  });
  expect(order.before[0]).not.toBe(order.th);
  expect(order.after[0]).toBe(order.th);
});
test("giao diện tiếng Việt không tải từ điển nào", async ({ page }) => {
  const got = []; page.on("request", (r) => /i18n\/(en|es|pt|id)\.js/.test(r.url()) && !r.serviceWorker() && got.push(r.url()));
  await page.goto("/"); await page.waitForFunction(() => window.__pq);
  expect(got).toEqual([]);
});
