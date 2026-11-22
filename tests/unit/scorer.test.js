import { test } from "node:test";
import assert from "node:assert/strict";
import { pickScorer, azureUsed, countAzure } from "../../src/engine/scorer.js";

const base = { azureOn: true, hasSR: true, mode: "stage", skill: 80, used: 0, limit: 40 };
test("chấm kết hợp: Azure cho bài kiểm tra, Boss, nhóm yếu, Chấm kỹ, máy không có nhận dạng", () => {
  assert.equal(pickScorer(base), "browser");
  assert.equal(pickScorer({ ...base, mode: "diag" }), "azure");
  assert.equal(pickScorer({ ...base, mode: "boss" }), "azure");
  assert.equal(pickScorer({ ...base, skill: 59 }), "azure");
  assert.equal(pickScorer({ ...base, skill: null }), "browser");
  assert.equal(pickScorer({ ...base, force: true }), "azure");
  assert.equal(pickScorer({ ...base, hasSR: false }), "azure"); // iPhone Safari
});
test("hết hạn mức thì lùi về trình duyệt; không có cả hai thì tự đánh giá", () => {
  assert.equal(pickScorer({ ...base, mode: "diag", used: 40 }), "browser");
  assert.equal(pickScorer({ ...base, hasSR: false, used: 40 }), "self");
  assert.equal(pickScorer({ ...base, azureOn: false, mode: "boss" }), "browser");
  assert.equal(pickScorer({ ...base, azureOn: false, hasSR: false }), "self");
  assert.equal(pickScorer({ ...base, limit: 0, force: true }), "browser");
});
test("đếm lượt Azure theo ngày", () => {
  const s = {};
  assert.equal(azureUsed(s, "2026-11-22"), 0);
  countAzure(s, "2026-11-22"); countAzure(s, "2026-11-22");
  assert.equal(azureUsed(s, "2026-11-22"), 2);
  assert.equal(azureUsed(s, "2026-11-23"), 0);
  countAzure(s, "2026-11-23");
  assert.equal(azureUsed(s, "2026-11-23"), 1);
});
