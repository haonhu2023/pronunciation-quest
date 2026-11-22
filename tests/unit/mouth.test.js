import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { phonesFromError, TEXT_ONLY } from "../../src/engine/err-phone.js";
import { SUBS } from "../../src/engine/analyze.js";
import { PHONES, FOCUS, mouthSVG, resolvePhone, compareHTML, phoneCaption } from "../../src/ui/mouth.js";
import { CAT_NAME } from "../../src/engine/game.js";

// Mọi khóa lỗi cố định mà analyze() có thể trả về (đọc thẳng từ mã nguồn để không bỏ sót)
const src = fs.readFileSync(new URL("../../src/engine/analyze.js", import.meta.url), "utf8");
const fixedKeys = [...src.matchAll(/key: "([^"]+)"/g)].map((m) => m[1]);
const analyzeKeys = [...new Set([...SUBS.map((s) => s[2]), ...fixedKeys])];

test("mọi lỗi của analyze() đều có khẩu hình hoặc được đánh dấu chỉ có lời khuyên chữ", () => {
  assert.ok(analyzeKeys.length >= 20);
  for (const k of analyzeKeys) {
    const ph = phonesFromError(k);
    if (TEXT_ONLY.has(k)) { assert.equal(ph, null, k); continue; }
    assert.ok(ph, `thiếu ánh xạ cho "${k}"`);
    assert.ok(resolvePhone(ph.target), `${k}: không vẽ được /${ph.target}/`);
    if (ph.produced) assert.ok(resolvePhone(ph.produced), `${k}: không vẽ được /${ph.produced}/`);
  }
});
test("lỗi dạng Azure: /x/ → /y/, Bỏ âm cuối /x/, /x/ chưa chuẩn", () => {
  assert.deepEqual(phonesFromError("/θ/ → /t/"), { target: "θ", produced: "t" });
  assert.deepEqual(phonesFromError("Bỏ âm cuối /k/"), { target: "k", produced: null });
  assert.deepEqual(phonesFromError("/æ/ chưa chuẩn"), { target: "æ", produced: null });
  assert.equal(phonesFromError("Bỏ sót từ"), null);
});
test("ký hiệu IPA phổ biến của Azure (en-US) đều vẽ được", () => {
  for (const p of ["i", "ɪ", "u", "ʊ", "ɛ", "æ", "ʌ", "ɑ", "ɔ", "ə", "ɝ", "ɚ", "ɹ", "θ", "ð", "ʃ", "ʒ", "tʃ", "dʒ", "s", "z", "l", "n", "m", "ŋ", "f", "v", "w", "p", "b", "t", "d", "k", "g", "ɡ"])
    assert.ok(resolvePhone(p), p);
});
test("mọi âm vẽ ra SVG hợp lệ, có chú thích; âm trọng tâm của mọi thế giới đều có", () => {
  for (const p of Object.keys(PHONES)) {
    const svg = mouthSVG(p);
    assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
    assert.equal((svg.match(/<path/g) || []).length, (svg.match(/\/>|<\/path>/g) || []).length - (svg.match(/<circle/g) || []).length, `${p}: thẻ path chưa đóng`);
    assert.ok(!/NaN|undefined/.test(svg), `${p}: tọa độ lỗi`);
    assert.ok(phoneCaption(p).length > 5);
  }
  for (const c of Object.keys(CAT_NAME)) for (const p of FOCUS[c] || []) assert.ok(PHONES[p], `${c}: ${p}`);
  assert.equal(mouthSVG("không-có"), "");
});
test("hình so sánh có cả âm đúng và âm đang đọc", () => {
  const h = compareHTML("θ", "t");
  assert.match(h, /Âm đúng \/θ\//);
  assert.match(h, /Bạn đang đọc \/t\//);
});
test("TH → T chọn /θ/ hay /ð/ theo phiên âm của từ", () => {
  assert.equal(phonesFromError("TH → T", "/θɪŋk/").target, "θ");
  assert.equal(phonesFromError("TH → T", "/ðɪs/").target, "ð");
  assert.equal(phonesFromError("TH → T").target, "θ");
  assert.equal(phonesFromError("TH → D", "/θriː/").target, "θ");
});
test("bỏ âm cuối: vẽ đúng âm cuối của từ theo phiên âm", async () => {
  const { lastPhone } = await import("../../src/engine/err-phone.js");
  assert.deepEqual(["/maʊθ/", "/dɑːɡz/", "/tʃeɪndʒ/", "/ˈwɔːntɪd/", "/siː/"].map(lastPhone), ["θ", "z", "dʒ", "d", "i"]);
  assert.equal(phonesFromError("Bỏ âm cuối", "/maʊθ/").target, "θ");
  assert.equal(phonesFromError("Bỏ đuôi -s", "/dɑːɡz/").target, "z");
  assert.equal(phonesFromError("Bỏ âm cuối").target, "t"); // không biết phiên âm thì dùng /t/
});
test("bỏ âm cuối trong câu (không có phiên âm): đoán âm từ chữ bị mất", async () => {
  const { phoneOfLetters } = await import("../../src/engine/err-phone.js");
  const { analyze } = await import("../../src/engine/analyze.js");
  assert.deepEqual(["top", "p", "th", "ck", "se", "ge", "nd", "ng"].map(phoneOfLetters), ["p", "p", "θ", "k", "s", "dʒ", "d", "ŋ"]);
  const e = analyze("laptop", "lap");
  assert.equal(e.lost, "top");
  assert.equal(phonesFromError(e.key, "", e.lost).target, "p");
});
