// 🛠️ Sửa câu sai: dữ liệu, chọn câu, lịch ôn, chỗ trong buổi Luyện 5 phút.
import { test } from "node:test";
import assert from "node:assert/strict";
import { USAGE } from "../../src/data/worlds.js";
import { ARPA } from "../../src/data/arpa.js";
import { USAGE_GROUPS, usageItems, pickUsage, usageRight, usageDiff, usageBuilds, usageTiles } from "../../src/engine/usage.js";
import { defaultSave, normalize } from "../../src/engine/storage.js";
import { store } from "../../src/engine/game.js";
import { review, itemKey, lookup } from "../../src/engine/srs.js";
import { buildSession } from "../../src/engine/session.js";
const D = (d) => Date.parse(`${d}T09:00:00`);

test("40 lỗi, 4 nhóm, câu nào cũng đủ 4 phần, đọc to chấm được, tra lại được từ lịch ôn", () => {
  const all = usageItems();
  assert.equal(all.length, 40); assert.deepEqual(USAGE_GROUPS, ["word", "verb", "prep", "noun"]);
  assert.equal(new Set(all.map(itemKey)).size, 40);
  assert.equal(new Set(all.slice(0, 4).map((it) => it.w)).size, 4); // xen kẽ nhóm
  for (const it of all) {
    assert.equal(it.d.length, 4); assert.ok(it.d.every(Boolean)); assert.notEqual(it.d[0], it.d[1]);
    for (const w of it.d[0].toLowerCase().match(/[a-z']+/g)) assert.ok(ARPA[w], `${w}: ${it.d[0]}`);
    assert.deepEqual(lookup(itemKey(it)).d, it.d);
  }
  // không câu "sai" nào lại là câu đúng ở chỗ khác
  const good = new Set(Object.values(USAGE).flat().map((d) => d[0]));
  for (const it of all) assert.ok(!good.has(it.d[1]), it.d[1]);
});
test("usageDiff tách đúng chỗ khác nhau và ghép lại được cả hai câu", () => {
  assert.deepEqual(usageDiff("I really like it.", "I very like it."), ["I", "really", "very", "like it."]);
  assert.deepEqual(usageDiff("I'm waiting for the bus.", "I'm waiting the bus."), ["I'm waiting", "for", "", "the bus."]);
  for (const it of usageItems()) {
    const [a, g, b, z] = usageDiff(it.d[0], it.d[1]), j = (...x) => x.filter(Boolean).join(" ");
    assert.equal(j(a, g, z), it.d[0]); assert.equal(j(a, b, z), it.d[1]); assert.ok(g || b);
  }
});
test("chọn câu: đến hạn trước, rồi câu mới; đếm câu làm đúng; lưu và nạp lại không mất", () => {
  const s = defaultSave(), all = usageItems();
  review(s, all[9], 0, D("2026-12-01")); review(s, all[0], 100, D("2026-12-10"));
  const p = pickUsage(s, 5, { now: D("2026-12-11") });
  assert.equal(itemKey(p[0]), itemKey(all[9])); assert.ok(!p.some((it) => itemKey(it) === itemKey(all[0])));
  assert.equal(usageRight(s), 1);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(s))).srs, s.srs);
});
test("Luyện 5 phút: 1 câu sửa lỗi, tối đa 2 khi đến hạn; buổi quay lại 4 câu không thêm", () => {
  const s = (store.save = defaultSave()), now = D("2026-12-20"), n = (l) => l.filter((x) => x.type === "usage").length;
  for (let k = 0; k < 20; k++) { const l = buildSession(s, now); assert.equal(l.length, 8); assert.equal(n(l), 1); assert.equal(n(buildSession(s, now, 4)), 0); }
  for (const it of usageItems().slice(0, 20)) review(s, it, 0, D("2026-12-10"));
  for (let k = 0; k < 20; k++) { const l = buildSession(s, now); assert.equal(l.length, 8); assert.equal(n(l), 2); }
});
test("ghép câu: lần đầu chọn, đã đúng thì ghép, ghép sai lại chọn; luôn đủ từ và có từ thừa", () => {
  const s = defaultSave(), it = usageItems()[0];
  assert.equal(usageBuilds(s, it), false);
  review(s, it, 100, D("2026-12-01")); assert.equal(usageBuilds(s, it), true);
  review(s, it, 0, D("2026-12-04")); assert.equal(usageBuilds(s, it), false);
  for (const { d: [good, bad] } of usageItems()) for (let k = 0; k < 10; k++) {
    const tiles = usageTiles(good, bad), left = [...tiles];
    for (const w of good.split(" ")) { const i = left.indexOf(w); assert.ok(i >= 0, `${good}: thiếu ${w}`); left.splice(i, 1); }
    assert.ok(left.length >= 1, good); assert.ok(!tiles.join(" ").startsWith(good));
  }
});
