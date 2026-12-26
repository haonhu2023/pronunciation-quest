import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";
import { goTo } from "./nav.js";

test.use({ permissions: ["microphone"] });
const day = (n) => { const d = new Date(Date.now() + n * 864e5), p = (x) => String(x).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const seed = (page, extra) => page.addInitScript((extra) => { if (!localStorage.getItem("pq-save-v3")) localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 200, diag: "2026-12-20", skill: { th: 30 }, settings: { onboarded: true }, ...extra })); }, extra);

test("💬 Câu dùng ngay: đổi mục đích, luyện 5 câu, trang chính đếm số câu nói được", async ({ page }) => {
  await page.addInitScript(mockPerfectSR); await seed(page, {});
  await page.goto("/");
  await expect(page.locator("#go-topic")).toContainText("nói được 0/12 câu");
  await page.locator("#go-topic").click();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.locator('input[name=topic][value="travel"]').check();
  await expect(page.locator(".rcp").first()).toContainText("check-in desk");
  await page.locator("#tpgo").click();
  await expect(page.locator("p.sub").first()).toContainText("💬 Du lịch");
  for (let k = 0; k < 5; k++) { await page.locator("#mic").click(); await page.locator("#nx").click(); }
  await expect(page.locator("h2")).toHaveText("💬 Thêm 5 câu bạn nói được!");
  await page.locator("#back").click();
  await expect(page.locator("#go-topic")).toContainText("Du lịch");
  await expect(page.locator("#go-topic")).toContainText("nói được 5/12 câu");
});
test("👋 Nghỉ 10 ngày: Mo mừng quay lại, buổi đầu chỉ 4 câu; hôm sau trở lại bình thường", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await seed(page, { last: day(-10), streak: 12, hist: Array.from({ length: 23 }, (_, i) => ({ d: `2026-11-${String(i + 1).padStart(2, "0")}`, skill: { th: 30 } })) });
  await page.goto("/");
  await expect(page.locator(".greet")).toContainText("Bạn đã luyện 23 ngày, công sức đó vẫn còn nguyên");
  await expect(page.locator("#go-quick")).toHaveText("▶️ Khởi động lại 2 phút");
  await page.locator("#go-quick").click();
  await expect(page.locator("p.sub").first()).toContainText("Câu 1/4");
  await page.evaluate(async () => { const { touchStreak } = await import("/src/engine/game.js"); touchStreak(); });
  await page.locator("#bk").click();
  await expect(page.locator("#go-quick")).toHaveText("▶️ Luyện 5 phút");
});
test.describe("🎙️ Nghe mình tiến bộ", () => {
  test("ghi, tải lại trang vẫn còn, bản ghi sau thành bản thứ hai, xóa được", async ({ page }) => {
    await seed(page, {}); page.on("dialog", (d) => d.accept());
    await page.goto("/");
    await goTo(page, "prof");
    const rec = async () => { await page.locator("#vdr").click(); await expect(page.locator("#vdr")).toContainText("Dừng ghi"); await page.waitForTimeout(500); await page.locator("#vdr").evaluate((b) => b.click()); /* nút đang ghi có hiệu ứng phóng to nên click() chờ mãi */ await expect(page.locator("#vdr")).toContainText("Ghi lại"); };
    await rec();
    await expect(page.locator("#vd1")).toBeVisible(); await expect(page.locator("#vd2")).toHaveCount(0);
    // giả như bản đầu ghi từ 3 tuần trước
    await page.evaluate(async () => { const m = await import("/src/engine/storage.js"); const v = await m.kvGet(m.VOICE_KEY); v.first.d = "2026-12-01"; await m.kvSet(m.VOICE_KEY, v); });
    await page.reload(); await goTo(page, "prof");
    await expect(page.locator("#vd1")).toHaveText("▶ 1/12/2026");
    await rec();
    await expect(page.locator("#vd2")).toBeVisible(); await expect(page.locator("#vdb")).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("pq-save-v3").includes("voice"))).toBe(false);
    await page.locator("#vdx").click();
    await expect(page.locator("#vd1")).toHaveCount(0); await expect(page.locator("#vdr")).toContainText("Ghi giọng hôm nay");
  });
  test("lời mời ghi giọng hiện sau buổi luyện đầu tiên và dẫn tới Hồ sơ", async ({ page }) => {
    await seed(page, {}); await page.goto("/"); await page.waitForFunction(() => window.__pq);
    await page.evaluate(async () => { const m = await import("/src/ui/voice-diary.js"); const s = await import("/src/ui/screens.js"); await m.inviteDiary(document.querySelector("#app").firstElementChild, () => s.profile()); });
    await page.locator("#dgo").click();
    await expect(page.locator("#diary h3")).toContainText("Nghe mình tiến bộ");
  });
});
