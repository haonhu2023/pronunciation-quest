// v3.16: 🧠 chấm từng âm ngay trên máy. CI không tải mô hình 242 MB, nên thay bước chạy mô hình bằng kết quả dựng sẵn
// (cùng hàm toAssessment mà bộ chấm thật dùng); phần chạy thật với mô hình + micro giả được kiểm riêng (xem README).
import { test, expect } from "@playwright/test";

const seed = () => {
  if (sessionStorage.seeded) return;
  sessionStorage.seeded = 1;
  localStorage.setItem("pq-save-v3", JSON.stringify({ v: 3, t: Date.now(), xp: 50, streak: 1, diag: "2026-12-01", settings: { onboarded: true } }));
};
// Giả lập: mô hình đã tải và "nghe" think thành sink (/θ/ → /s/)
async function fakeLocal(page) {
  await page.waitForFunction(() => window.__pq && window.__pq.local);
  await page.evaluate(async () => {
    const ps = await import("/src/engine/phone-score.js");
    const L = window.__pq.local;
    L.enabled = () => true;
    L.assess = async (text, isSent, onStage) => {
      onStage("score");
      const words = ps.targetWords(text);
      const scored = ps.scoreUnits(ps.emitter(...fakeLp(["<pad>", "s", "<pad>", "ɪ", "<pad>", "ŋ", "<pad>", "k", "<pad>"])), ps.buildUnits(words));
      return { json: ps.toAssessment(words, scored) };
      function fakeLp(frames) {
        const V = ps.TOKENS.length, lp = new Float32Array(frames.length * V);
        frames.forEach((tok, t) => { const j = ps.TOKENS.indexOf(tok); for (let k = 0; k < V; k++) lp[t * V + k] = Math.log(k === j ? 0.97 : 0.03 / (V - 1)); });
        return [lp, frames.length];
      }
    };
  });
}
async function renderWord(page, word, ipa) {
  await page.evaluate(async ([word, ipa]) => {
    const { RENDER, setMode } = await import("/src/ui/play.js");
    setMode("drill");
    document.querySelector("#app").innerHTML = `<div class="card" id="card"></div>`;
    RENDER.word({ type: "word", d: [word, ipa, "nghĩ", 1], cat: "th", w: "th" }, document.querySelector("#card"), () => {});
  }, [word, ipa]);
}

test("🧠 Chấm trên máy: gọi đúng tên âm sai (/θ/ → /s/), ghi lịch sử, không tốn lượt Azure", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  await fakeLocal(page);
  await renderWord(page, "think", "/θɪŋk/");
  await expect(page.locator("#fb")).toContainText("ngay trên thiết bị");
  await page.locator("#mic").click();
  await expect(page.locator(".azbadge")).toContainText("Trên máy");
  await expect(page.locator("#fb")).toContainText("/θ/ nghe giống /s/");
  const s = await page.evaluate(() => window.__pq.store.save);
  expect(s.errLog.map((e) => [e.key, e.word])).toEqual([["/θ/ → /s/", "think"]]);
  expect((s.azure && s.azure.n) || 0).toBe(0);
});

test("🧠 Cài đặt: thẻ tải mô hình, nói rõ dung lượng và độ chính xác; trang được cách ly để chạy nhiều luồng", async ({ page }) => {
  await page.addInitScript(seed);
  await page.goto("/");
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
  // Luồng phụ của onnxruntime cũng phải có COEP, nếu thiếu thì chế độ nhiều luồng treo khi nạp mô hình
  const coep = await page.evaluate(async () => (await fetch("vendor/ort/ort-wasm-simd-threaded.mjs")).headers.get("cross-origin-embedder-policy"));
  expect(coep).toBe("credentialless");
  await page.getByRole("button", { name: /Cài đặt/ }).click();
  const card = page.locator("#lcard");
  await expect(card).toContainText("242 MB");
  await expect(card).toContainText("không thay giáo viên");
  await expect(card.locator("#ldl")).toBeVisible();
});

test.describe("máy tiếng Anh", () => {
  test.use({ locale: "en-US" });
  test("🧠 thẻ cài đặt bằng tiếng Anh", async ({ page }) => {
    await page.addInitScript(seed);
    await page.goto("/");
    await page.getByRole("button", { name: /Settings/ }).click();
    await expect(page.locator("#lcard")).toContainText("Sound-by-sound scoring on your device");
    await expect(page.locator("#lcard #ldl")).toContainText("Download model (242 MB)");
  });
});
