import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { build, OUT } from "../../tools/build-data.mjs";
import { PRON_OVERRIDES, LISTS } from "../../tools/lists.mjs";
import { WORLDS } from "../../src/data/worlds.js";
import { tierOf, maxTier, pickByTier, stageItems, store, STAGE_SIZE, firstKind } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";

test("nội dung hợp lệ theo CMUdict: không thiếu từ, cặp từ khác âm, đáp án -s/-ed và trọng âm xác định được, không trùng", () => {
  const { problems } = build();
  assert.deepEqual(problems, []);
});
test("src/data/worlds.js là bản mới nhất (đã chạy npm run build:data)", () => {
  assert.equal(fs.readFileSync(OUT, "utf8"), build().code, "hãy chạy: npm run build:data");
});
test("mọi ghi đè cách đọc đều có lý do và có dùng tới", () => {
  const used = new Set(JSON.stringify(LISTS).toLowerCase().match(/[a-z']+/g));
  for (const [w, [arpa, why]] of Object.entries(PRON_OVERRIDES)) {
    assert.match(arpa, /^[A-Z]+[0-2]?( [A-Z]+[0-2]?)*$/, w);
    assert.ok(why && why.length > 10, `${w}: thiếu lý do`);
    assert.ok(used.has(w), `${w}: không có trong nội dung`);
  }
});
test("đủ khối lượng: mỗi thế giới (trừ Boss) có ≥ 26 cặp/mục nhận biết, 30 từ, 15 câu, đủ 3 bậc (v3.15)", () => {
  for (const w of WORLDS.filter((x) => x.cat !== "mix")) {
    const first = w.pairs || w.sorts || w.stress || w.sstress;
    assert.ok(first.length >= 26, `${w.id}: ${first.length} mục nhận biết`);
    assert.equal(w.words.length, 30, w.id);
    assert.equal(w.sentences.length, 15, w.id);
    for (const arr of [first, w.words, w.sentences]) for (const t of [1, 2, 3]) assert.ok(arr.some((d) => tierOf(d) === t), `${w.id}: thiếu bậc ${t}`);
  }
});
test("chọn theo bậc: kỹ năng thấp chỉ gặp bậc 1; thiếu thì bù bậc kế tiếp", () => {
  assert.deepEqual([null, 10, 49, 50, 79, 80].map(maxTier), [2, 1, 1, 2, 2, 3]);
  const arr = [["a", 1], ["b", 1], ["c", 2], ["d", 3]];
  assert.deepEqual(pickByTier(arr, 2, 1).map((d) => d[0]).sort(), ["a", "b"]);
  assert.deepEqual(pickByTier(arr, 3, 1).map((d) => d[0]).sort(), ["a", "b", "c"]);
  store.save = { ...defaultSave(), skill: { th: 20 } };
  const th = WORLDS.find((w) => w.id === "th");
  for (let i = 0; i < 20; i++) for (const it of stageItems(th, "words")) assert.equal(tierOf(it.d), 1);
  for (const w of WORLDS) for (const k of [firstKind(w), "words", "sent"]) assert.equal(stageItems(w, k).length, STAGE_SIZE[k === firstKind(w) ? k : k], `${w.id}.${k}`);
});
