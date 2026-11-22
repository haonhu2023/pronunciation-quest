import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../../src/engine/analyze.js";

// [từ đích, máy nghe được, loại lỗi mong đợi (null = không nhận ra lỗi)]
const CASES = [
  ["seat", "see", "Bỏ âm cuối"], ["bike", "buy", "Bỏ âm cuối"], ["desk", "des", "Bỏ âm cuối"],
  ["walked", "walk", "Bỏ đuôi -ed"], ["cats", "cat", "Bỏ đuôi -s"], ["book", "books", "Thêm /s/ thừa"],
  ["sport", "support", "Chèn nguyên âm vào cụm"], ["street", "sutreet", "Chèn nguyên âm vào cụm"],
  ["fast", "fat", "Bỏ phụ âm trong cụm"],
  ["think", "tink", "TH → T"], ["three", "tree", "TH → T"], ["think", "sink", "TH → S"],
  ["she", "see", "SH → S"], ["ship", "sip", "SH → S"], ["cheap", "sheep", "CH → SH"],
  ["light", "night", "L → N"], ["right", "light", "R → L"], ["really", "leally", "R → L"], ["no", "low", "N → L"],
  ["very", "berry", "V → B"],
  ["sheep", "ship", "Nguyên âm dài → ngắn"], ["leave", "live", "Nguyên âm dài → ngắn"],
  ["mouth", "mout", "TH → T"], ["bath", "bat", "TH → T"], ["wash", "was", "SH → S"], ["teach", "teas", "CH → SH"],
  ["wanted", "wanted", null], ["hello", "yellow", null]
];
for (const [t, h, key] of CASES) {
  test(`${t} → "${h}" = ${key ?? "không lỗi"}`, () => {
    const r = analyze(t, h);
    assert.equal(r ? r.key : null, key);
    if (r) assert.ok(r.msg.length > 10, "phải có lời giải thích");
  });
}
test("không phân biệt hoa thường và dấu câu", () => {
  assert.equal(analyze("Think!", "tink").key, "TH → T");
});
