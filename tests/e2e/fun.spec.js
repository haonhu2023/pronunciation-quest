// Vòng "cuốn hút & hài hước": Luyện 5 phút, Tai nạn phát âm, Mo hai tính cách, boss thoại, líu lưỡi tuần, nhắc lịch, chơi thử.
import { test, expect } from "@playwright/test";
import { mockPerfectSR, mockGarbageSR } from "./mocks.js";

const seed = (extra = {}) => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 0, diag: "2026-11-20", skill: { final: 30, lrn: 40 }, ...extra }));
};
// Trả lời đúng câu đang hiện, bất kể loại câu
async function answer(page, right = true) {
  const it = await page.evaluate(() => window.__pq.lastItem);
  if (it && it.type === "accident") {
    const t = await page.evaluate(() => window.__pq.lastTarget);
    await page.locator(right ? `.opt[data-k="${t}"]` : `.opt:not([data-k="${t}"])`).click();
  } else if (await page.locator("#mic").count()) {
    await page.locator("#mic").click();
  } else if (it && it.type === "listen") {
    const t = await page.evaluate(() => window.__pq.lastTarget);
    await page.locator(right ? `.opt[data-w="${t}"]` : `.opt:not([data-w="${t}"])`).first().click();
  } else if (it && it.type === "sort") {
    await page.locator(right ? `.opt[data-o="${it.d[1]}"]` : `.opt:not([data-o="${it.d[1]}"])`).first().click();
  } else if (it && it.type === "sstress") {
    for (const i of right ? it.d[1] : []) await page.locator(`.wtap[data-i="${i}"]`).click();
    if (!right) await page.locator(".wtap").first().click();
    await page.locator("#ck").click();
  } else {
    await page.locator(right ? `.opt[data-k="${it.d[2]}"]` : `.opt:not([data-k="${it.d[2]}"])`).first().click();
  }
  await page.locator("#nx").click();
}

test("▶️ Luyện 5 phút: 8 câu có 1 tai nạn, xong thì tổng kết và Sổ tai nạn có thẻ", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed);
  await page.goto("/");
  await expect(page.locator("#go-quick")).toHaveText("▶️ Luyện 5 phút");
  await page.locator("#go-quick").click();
  let accidents = 0;
  for (let k = 0; k < 8; k++) {
    await expect(page.locator("p.sub", { hasText: `Câu ${k + 1}/8` })).toBeVisible();
    const it = await page.evaluate(() => window.__pq.lastItem);
    if (it.type === "accident") accidents++;
    await answer(page);
  }
  expect(accidents).toBe(1);
  await expect(page.locator("h2")).toHaveText("🏁 Xong 5 phút!");
  await expect(page.locator("#more")).toContainText("Tốc độ");
  await page.locator("#back").click();
  await page.locator('nav button[data-go="prof"]').click();
  await expect(page.locator(".accpage.got")).toHaveCount(1);
  await expect(page.locator("h3", { hasText: "Sổ tai nạn" })).toContainText("1/31");
});

test("🚑 Câu tai nạn: chọn sai vẫn hiện thẻ hài hước và nút xem khẩu hình", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  await page.waitForFunction(() => window.__pq && window.__pq.store.save);
  await page.evaluate(async () => {
    const { RENDER } = await import("/src/ui/play.js");
    const { ACCIDENTS } = await import("/src/data/worlds.js");
    const a = ACCIDENTS.find((x) => x.id === "lrn-rice-lice");
    document.querySelector("#app").innerHTML = `<div class="card" id="card"></div>`;
    RENDER.accident({ type: "accident", d: a, cat: a.cat, w: a.cat }, document.querySelector("#card"), () => {});
  });
  const t = await page.evaluate(() => window.__pq.lastTarget);
  await page.locator(`.opt:not([data-k="${t}"])`).click();
  await expect(page.locator(".score")).toHaveText("❌ Nghe lại nhé!");
  await expect(page.locator(".acccard")).toHaveClass(t === "bad" ? /crash/ : /safe/);
  await expect(page.locator(".ipa")).toContainText("rice /raɪs/ ≠ lice /laɪs/");
  await expect(page.locator(".mo")).toBeVisible();
});

test("🚑 Đọc 'rice' mà máy nghe thành 'lice' thì hiện bong bóng tai nạn", async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { setTimeout(() => this.onresult({ results: [[{ transcript: "I love lice" }]] }), 30); }
    };
  });
  await page.addInitScript(seed);
  await page.goto("/");
  await page.waitForFunction(() => window.__pq && window.__pq.store.save);
  await page.evaluate(async () => {
    const { RENDER } = await import("/src/ui/play.js");
    document.querySelector("#app").innerHTML = `<div class="card" id="card"></div>`;
    RENDER.sent({ type: "sent", d: ["I love rice.", "Tôi mê cơm."], cat: "lrn", w: "lrn" }, document.querySelector("#card"), () => {});
  });
  await page.locator("#mic").click();
  await expect(page.locator(".acccard.crash")).toContainText("Tai nạn phát âm!");
  await expect(page.locator(".acccard.crash")).toContainText("chấy");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("pq-save-v3")).accidents);
  expect(Object.keys(saved)).toContain("lrn-rice-lice");
});

test("🦜 Đổi tính cách Mo trong Cài đặt thì câu thoại đổi theo", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  await page.locator('nav button[data-go="set"]').click();
  await expect(page.locator('input[name=mo][value="khia"]')).toBeChecked(); // mặc định cà khịa
  await page.locator('input[name=mo][value="hien"]').check();
  await expect(page.locator("#toast")).toContainText("dịu dàng");
  const r = await page.evaluate(async () => {
    const { moLine } = await import("/src/ui/fx.js");
    const { SCORE_LINES } = await import("/src/data/humor.js");
    const got = Array.from({ length: 6 }, () => moLine(95));
    return { hien: got.every((l) => SCORE_LINES.hien.great.includes(l)), khia: got.some((l) => SCORE_LINES.khia.great.includes(l)) };
  });
  expect(r).toEqual({ hien: true, khia: false });
});

test("⚔️ Boss nói câu thoại khác khi còn nửa máu và khi thua", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed, { skill: { final: 60 }, prog: { final: { listen: 2, words: 1, sent: 1 } } });
  await page.goto("/");
  await page.locator('.world[data-i="0"]').click();
  await page.locator("#boss").click();
  const { BOSSES } = await page.evaluate(() => import("/src/engine/modes.js").then((m) => ({ BOSSES: m.BOSSES })));
  const B = BOSSES.final;
  await expect(page.locator(".bossay")).toContainText(B.taunt);
  await page.locator("#mic").click(); await page.locator("#nx").click();
  await expect(page.locator(".hp > i")).toHaveAttribute("style", /width:\s*50%/);
  await expect(page.locator(".bossay")).toContainText(B.lines.half);
  await page.locator("#mic").click(); await page.locator("#nx").click();
  await expect(page.locator(".bossay")).toContainText(B.lines.win);
});

test("🌀 Líu lưỡi tuần: lưu kỷ lục, tải ảnh thách đấu", async ({ page }) => {
  await page.addInitScript(mockPerfectSR);
  await page.addInitScript(seed);
  await page.goto("/");
  await expect(page.locator(".twist")).toContainText("chưa thử");
  await page.locator("#go-twist").click();
  await page.locator("#mic").click();
  await page.locator("#nx").click();
  await expect(page.locator("h2")).toHaveText("🌀 Kỷ lục mới!");
  const dl = page.waitForEvent("download");
  await page.locator("#tshare").click();
  expect((await dl).suggestedFilename()).toBe("thach-dau-liu-luoi.png");
  await page.locator("#back").click();
  await expect(page.locator(".twist")).toContainText("kỷ lục 100");
  await expect(page.locator("#go-twist")).toHaveText("🔁 Phá kỷ lục");
});

test("⏰ Cài đặt: tải lịch nhắc .ics theo giờ đã chọn", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  await page.locator('nav button[data-go="set"]').click();
  await page.locator("#rtime").fill("07:30");
  const dl = page.waitForEvent("download");
  await page.locator("#rics").click();
  const d = await dl;
  expect(d.suggestedFilename()).toBe("nhac-luyen-phat-am.ics");
  const fs = await import("node:fs");
  const txt = fs.readFileSync(await d.path(), "utf8");
  expect(txt).toContain("RRULE:FREQ=DAILY");
  expect(txt).toMatch(/DTSTART[^:]*:\d{8}T073000/);
  expect(txt).toContain("\r\n");
});

test("🎮 Lần đầu: chọn Mo hiền, chơi thử 3 câu tai nạn rồi được mời kiểm tra", async ({ page }) => {
  await page.goto("/");
  await page.locator('input[name=obmo][value="hien"]').check();
  await page.locator("#ob-try").click();
  for (let k = 0; k < 3; k++) {
    await page.waitForFunction((n) => window.__pq && window.__pq.lastItem && document.querySelector(".acc"), k);
    await answer(page, k !== 1);
  }
  await expect(page.locator("h2")).toHaveText("🚑 2/3 tai nạn được phát hiện!");
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem("pq-save-v3")).settings);
  expect(st).toMatchObject({ mo: "hien", onboarded: true });
  await page.locator("#go-diag2").click();
  await expect(page.locator(".card").first()).toBeVisible();
});

test("🦷 Thế giới V–W–B–P–F: mở theo đề xuất, có khẩu hình; đọc 'very' mà máy nghe 'berry' thì gọi đúng lỗi V → B", async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { const el = document.querySelector(".bigword,.sent"); setTimeout(() => this.onresult({ results: [[{ transcript: (el ? el.textContent : "").replace(/v/gi, "b") }]] }), 30); }
    };
  });
  await page.addInitScript(seed, { skill: { final: 90, ending: 90, cluster: 90, lrn: 90, sh: 90, vowel: 90, vb: 10, th: 90, stress: 90 } });
  await page.goto("/");
  const vb = page.locator(".world", { hasText: "V – W – B – P – F" });
  await expect(vb).toContainText("Ưu tiên #1");
  await vb.click();
  await expect(page.locator("h2")).toContainText("🦷 V – W – B – P – F");
  await expect(page.locator(".mfig")).toHaveCount(5);
  await expect(page.locator(".bosscard")).toContainText("Ong Vò Ve");
  await page.evaluate(async () => {
    const { RENDER } = await import("/src/ui/play.js");
    document.querySelector("#app").innerHTML = `<div class="card" id="card"></div>`;
    RENDER.word({ type: "word", d: ["very", "/ˈveri/", "rất", 1], cat: "vb", w: "vb" }, document.querySelector("#card"), () => {});
  });
  await page.locator("#mic").click();
  await expect(page.locator(".diag")).toContainText("Lỗi V → B");
  await page.locator(".mbtn").click();
  await expect(page.locator(".mcompare svg")).toHaveCount(2);
});
