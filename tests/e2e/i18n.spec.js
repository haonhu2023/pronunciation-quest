// Đa ngôn ngữ: máy dùng tiếng Anh thì app hiện tiếng Anh + hồ sơ quốc tế; đổi ngôn ngữ/hồ sơ trong Cài đặt.
import { test, expect } from "@playwright/test";
import { mockPerfectSR } from "./mocks.js";

const VI = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
const seed = (extra = {}) => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 120, streak: 4, diag: "2026-11-20", skill: { final: 60, lrn: 40, th: 30 },
    prog: { final: { listen: 2, words: 1, sent: 1 } }, accidents: { "lrn-rice-lice": "2026-11-21" }, errs: { "Bỏ âm cuối": 3, "TH → T": 2 }, ...extra }));
};
// Chữ tiếng Việt còn sót trên màn hình (bỏ qua tên các ngôn ngữ trong ô chọn)
const leftovers = async (page) => { await page.waitForFunction(() => window.__pq); return page.evaluate((re) => document.body.innerText.split("\n").filter((l) => new RegExp(re, "i").test(l) && !/Tiếng Việt|Português|Español/.test(l)), VI.source); };

test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });

  test("lần đầu mở: hướng dẫn, thanh điều hướng, hồ sơ quốc tế đều bằng tiếng Anh", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("nav")).toContainText("🗺️ Map");
    await expect(page.locator(".onboard h2")).toHaveText("Hi, I'm Mo the parrot! 🦜");
    await expect(page.locator(".onboard")).toContainText("hardest to understand");
    expect(await leftovers(page)).toEqual([]);
    await page.locator("#ob-skip").click();
    await page.locator('nav button[data-go="set"]').click();
    await expect(page.locator('input[name=lang][value="en"]')).toBeChecked();
    await expect(page.locator('input[name=l1][value="intl"]')).toBeChecked();
  });

  test("mọi màn hình chính không còn chữ tiếng Việt", async ({ page }) => {
    await page.addInitScript(mockPerfectSR);
    await page.addInitScript(seed);
    await page.goto("/");
    await expect(page.locator("#go-quick")).toHaveText("▶️ 5-minute practice");
    expect(await leftovers(page)).toEqual([]);
    for (const go of ["prof", "res", "set", "diag"]) {
      await page.locator(`nav button[data-go="${go}"]`).click();
      await expect(page.locator("#app h2").first()).toBeVisible();
      expect(await leftovers(page), go).toEqual([]);
    }
    await page.locator('nav button[data-go="res"]').click();
    await expect(page.locator("#app")).toContainText("Lingua Franca Core");
    await page.locator('nav button[data-go="prof"]').click();
    await expect(page.locator("#app")).toContainText("Dropped final sound");
    await expect(page.locator(".accpage.got")).toContainText("I love… lice.");
    // Thế giới + boss
    await page.locator('nav button[data-go="home"]').click();
    await page.locator('.world[data-i="0"]').click();
    await expect(page.locator("h2")).toContainText("Swallowed final sounds");
    expect(await leftovers(page)).toEqual([]);
    await page.locator("#boss").click();
    await expect(page.locator(".bossname")).toHaveText("The Sound Eater");
    await expect(page.locator(".bossay")).toContainText("I shall devour all your final sounds!");
    expect(await leftovers(page)).toEqual([]);
  });

  test("Luyện 5 phút bằng tiếng Anh: câu đọc không hiện nghĩa tiếng Việt, tổng kết tiếng Anh", async ({ page }) => {
    await page.addInitScript(mockPerfectSR);
    await page.addInitScript(seed);
    await page.goto("/");
    await page.locator("#go-quick").click();
    for (let k = 0; k < 8; k++) {
      await expect(page.locator("p.sub", { hasText: `Question ${k + 1}/8` })).toBeVisible();
      expect(await leftovers(page)).toEqual([]);
      const it = await page.evaluate(() => window.__pq.lastItem);
      if (it.type === "accident") {
        const t = await page.evaluate(() => window.__pq.lastTarget);
        await page.locator(`.opt[data-k="${t}"]`).click();
        await expect(page.locator(".score")).toHaveText("✅ Sharp ears!");
      } else if (await page.locator("#mic").count()) await page.locator("#mic").click();
      else if (it.type === "listen") await page.locator(`.opt[data-w="${await page.evaluate(() => window.__pq.lastTarget)}"]`).click();
      else if (it.type === "sort") await page.locator(`.opt[data-o="${it.d[1]}"]`).click();
      else await page.locator(`.opt[data-k="${it.d[2]}"]`).click();
      expect(await leftovers(page)).toEqual([]);
      await page.locator("#nx").click();
    }
    await expect(page.locator("h2")).toHaveText("🏁 5 minutes done!");
  });
});

test.describe("máy tiếng Anh: hướng dẫn", () => {
  test.use({ locale: "en-US" });
  test("Cài đặt dẫn tới trang hướng dẫn tiếng Anh; hai trang hướng dẫn trỏ sang nhau", async ({ page }) => {
    await page.addInitScript(seed);
    await page.goto("/");
    await page.locator('nav button[data-go="set"]').click();
    await page.locator('a[href="guide-en.html"]').click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h2")).toHaveText("📖 Guide");
    expect(await page.evaluate((re) => new RegExp(re, "i").test(document.querySelector("main").innerText.replace("Hướng dẫn tiếng Việt", "")), VI.source)).toBe(false);
    await page.locator('a[href="guide.html"]').click();
    await expect(page.locator("h2")).toHaveText("📖 Hướng dẫn");
    await expect(page.locator('a[href="guide-en.html"]')).toBeVisible();
  });
});

test.describe("máy tiếng Anh: các màn còn lại", () => {
  test.use({ locale: "en-GB" });
  test("hướng dẫn 3 bước, chơi thử, Tốc độ, Sinh tồn, líu lưỡi: không còn chữ tiếng Việt", async ({ page }) => {
    await page.addInitScript(mockPerfectSR);
    await page.goto("/");
    for (let k = 0; k < 2; k++) { expect(await leftovers(page)).toEqual([]); await page.locator("#ob-next").click(); }
    expect(await leftovers(page)).toEqual([]);
    await page.goto("/");
    await page.locator("#ob-try").click();
    for (let k = 0; k < 3; k++) {
      await page.waitForFunction(() => document.querySelector(".acc"));
      const t = await page.evaluate(() => window.__pq.lastTarget);
      await page.locator(`.opt[data-k="${t}"]`).click();
      expect(await leftovers(page)).toEqual([]);
      await page.locator("#nx").click();
    }
    await expect(page.locator("h2")).toHaveText("🚑 3/3 accidents spotted!");
    await page.locator("#back").click();
    await page.evaluate(() => { const s = window.__pq.store.save; s.diag = "2026-11-20"; s.skill = { final: 50 }; });
    await page.locator('nav button[data-go="home"]').click();
    await page.locator("#go-speed").click();
    await expect(page.locator(".speed")).toContainText("Speed");
    expect(await leftovers(page)).toEqual([]);
    await page.locator("#bk").click();
    await page.locator("#go-surv").click();
    await expect(page.locator(".surv")).toContainText("Tier 1");
    expect(await leftovers(page)).toEqual([]);
    await page.locator("#bk").click();
    await page.locator("#go-twist").click();
    await page.locator("#mic").click();
    await page.locator("#nx").click();
    await expect(page.locator("h2")).toHaveText("🌀 New record!");
    expect(await leftovers(page)).toEqual([]);
  });
});

// Dữ liệu mẫu đã xong thế giới Âm cuối, nên ưu tiên #1 của hồ sơ Trung Quốc là nhóm kế tiếp (đuôi -s/-ed)
for (const [locale, l1, top, text] of [["ja-JP", "east", "L – R – N", "ㄹ"], ["zh-CN", "zh", "-s and -ed endings", "Mandarin"], ["es-ES", "es", "Long and short vowels", "Espain"]]) {
  test.describe(`máy ${locale}`, () => {
    test.use({ locale });
    test(`tự chọn hồ sơ ${l1}: lộ trình ưu tiên #1 và phần Research đúng tiếng mẹ đẻ`, async ({ page }) => {
      // Giao diện tiếng Anh (máy tiếng Tây Ban Nha giờ mặc định giao diện tiếng Tây Ban Nha), hồ sơ vẫn tự chọn theo máy
      await page.addInitScript(seed, { skill: {}, settings: { lang: "en" } });
      await page.goto("/");
      await expect(page.locator(".world", { hasText: "Priority #1" })).toContainText(top);
      await page.locator('nav button[data-go="set"]').click();
      await expect(page.locator(`input[name=l1][value="${l1}"]`)).toBeChecked();
      await page.locator('nav button[data-go="res"]').click();
      await expect(page.locator("#app")).toContainText(text);
      expect(await leftovers(page)).toEqual([]);
    });
  });
}

test("đổi sang English trong Cài đặt: tải lại, giao diện tiếng Anh, hồ sơ tự chuyển sang quốc tế", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  await expect(page.locator("nav")).toContainText("🗺️ Bản đồ");
  await page.locator('nav button[data-go="set"]').click();
  await page.locator('input[name=lang][value="en"]').click({ noWaitAfter: true });
  await expect(page.locator("nav")).toContainText("⚙️ Settings");
  await page.locator('nav button[data-go="set"]').click();
  await expect(page.locator('input[name=l1][value="intl"]')).toBeChecked();
  // Giữ tiếng Anh nhưng chọn hồ sơ người Việt: phần "Vì sao cần luyện" nói về người Việt
  await page.locator('input[name=l1][value="vi"]').click({ noWaitAfter: true });
  await page.waitForFunction(() => window.__pq && JSON.parse(localStorage.getItem("pq-save-v3")).settings.l1 === "vi" && !document.querySelector("input[name=l1]"));
  await page.locator('nav button[data-go="res"]').click();
  await expect(page.locator("#app")).toContainText("Vietnamese learners");
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem("pq-save-v3")).settings);
  expect(st).toMatchObject({ lang: "en", l1: "vi", l1Chosen: true });
});

test("tiếng Việt + hồ sơ quốc tế: thứ tự ưu tiên đổi (TH thấp nhất), lời giải thích theo Lingua Franca Core", async ({ page }) => {
  await page.addInitScript(seed, { settings: { l1: "intl", l1Chosen: true } });
  await page.goto("/");
  await page.locator('nav button[data-go="res"]').click();
  await expect(page.locator("#app")).toContainText("Người học quốc tế");
  await expect(page.locator(".card", { hasText: "👅 Âm TH" })).toContainText("mức ưu tiên 40%");
  await expect(page.locator(".card", { hasText: "👅 Âm TH" })).toContainText("Lingua Franca Core");
});
