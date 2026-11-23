// v3.8: nói cho máy phân biệt cặp từ, báo cáo tuần, luyện đúng lỗi của tôi.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { scorePair } from "../../src/engine/scoring.js";
import { store, WORLDS, stageItems } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";
import { buildSession, errDrill, topErrors, DRILL_SIZE } from "../../src/engine/session.js";
import { weekReport, showWeekCard, lastWeekEnd } from "../../src/engine/report.js";
import { itemKey, lookup } from "../../src/engine/srs.js";
import { emit } from "../../src/engine/events.js";
import { WEEK_LINES, weekMood } from "../../src/data/humor.js";

beforeEach(() => { store.save = defaultSave(); });
const at = (d) => new Date(d + "T12:00:00").getTime();

test("scorePair: đọc đúng cả hai từ thì 100; nghe A thành B thì nửa đó 0 và gọi tên lỗi", () => {
  assert.equal(scorePair("ship", "sheep", ["ship sheep"]).score, 100);
  const s = scorePair("ship", "sheep", ["sheep sheep"]);
  assert.equal(s.score, 50);
  assert.ok(s.swap);
  assert.equal(s.err.word, "ship");
  assert.equal(s.err.key, "Nguyên âm ngắn → dài");
  const v = scorePair("very", "berry", ["berry berry"]);
  assert.equal(v.err.key, "V → B");
  assert.equal(scorePair("ship", "sheep", ["ship"]).score, 50); // thiếu từ thứ hai
  assert.equal(scorePair("ship", "sheep", []).score, 0);
  // chọn phương án tốt nhất trong các phương án máy nghe được
  assert.equal(scorePair("light", "right", ["light light", "light right"]).score, 100);
});

test("pairsay có trong màn Đọc từ (2/6 câu), trong phiên 5 phút và trong lịch ôn", () => {
  const w = WORLDS.find((x) => x.id === "lrn");
  const it = stageItems(w, "words");
  assert.equal(it.length, 6);
  assert.equal(it.filter((i) => i.type === "pairsay").length, 2);
  assert.equal(stageItems(WORLDS.find((x) => x.id === "stress"), "words").some((i) => i.type === "pairsay"), false); // không có cặp từ
  const p = it.find((i) => i.type === "pairsay");
  assert.deepEqual(lookup(itemKey(p)), p);
  store.save.diag = "2026-11-20"; store.save.skill = { lrn: 20 };
  const s = buildSession(store.save);
  assert.equal(s.filter((i) => i.type === "pairsay").length, 1);
  assert.equal(new Set(s.map(itemKey)).size, s.length);
});

test("huy hiệu Miệng phân minh: 10 lần pairsay ≥ 80", () => {
  let got = [];
  for (let k = 0; k < 10; k++) got = got.concat(emit(store.save, "answer", { type: "pairsay", score: k === 0 ? 70 : 90, cat: "lrn", w: "lrn" }).badges.map((b) => b.id));
  assert.ok(!got.includes("pairs10"));
  got = emit(store.save, "answer", { type: "pairsay", score: 95, cat: "lrn", w: "lrn" }).badges.map((b) => b.id);
  assert.ok(got.includes("pairs10"));
});

test("weekReport: 7 ngày gần nhất, so với tuần trước, tiến bộ nhất, tai nạn và huy hiệu mới", () => {
  Object.assign(store.save, {
    streak: 5,
    daylog: [{ d: "2026-11-12", secs: 120, answers: 4, correct: 2 }, { d: "2026-11-17", secs: 600, answers: 20, correct: 15 }, { d: "2026-11-20", secs: 300, answers: 10, correct: 9 }],
    hist: [{ d: "2026-11-10", skill: { th: 30, final: 50 } }, { d: "2026-11-20", skill: { th: 45, final: 52 } }],
    accidents: { a: "2026-11-18", b: "2026-11-01" }, badges: { x: "2026-11-20" }
  });
  const r = weekReport(store.save, at("2026-11-22"));
  assert.deepEqual([r.from, r.to, r.days, r.mins, r.answers, r.acc], ["2026-11-16", "2026-11-22", 2, 15, 30, 80]);
  assert.deepEqual(r.prev, { days: 1, mins: 2, answers: 4, acc: 50 });
  assert.deepEqual(r.best, { cat: "th", delta: 15, to: 45 });
  assert.deepEqual([r.accidents, r.badges, r.streak], [1, 1, 5]);
  // Tuần trống
  const e = weekReport(defaultSave(), at("2026-11-22"));
  assert.deepEqual([e.days, e.mins, e.answers, e.acc, e.best], [0, 0, 0, null, null]);
  // Thẻ đầu tuần: thứ Hai–Tư, xem lại tuần trước (kết thúc Chủ nhật)
  assert.equal(weekReport(store.save, lastWeekEnd(at("2026-11-24"))).to, "2026-11-22");
  assert.equal(showWeekCard(store.save, at("2026-11-23")), true);
  assert.equal(showWeekCard(store.save, at("2026-11-26")), false);
  assert.equal(showWeekCard(defaultSave(), at("2026-11-23")), false);
  for (const p of ["hien", "khia"]) for (const d of [0, 3, 7]) assert.ok(WEEK_LINES[p][weekMood(d)]);
});

test("errDrill: lỗi nhiều nhất → đúng thế giới, 8 câu không lặp; không có lỗi thì rỗng", () => {
  assert.deepEqual(errDrill(store.save), []);
  store.save.errs = { "V → B": 7, "TH → T": 4, "Bỏ âm cuối": 1, "Lạ": 99 };
  assert.deepEqual(topErrors(store.save).map((e) => e.cat), ["vb", "th"]);
  const d = errDrill(store.save);
  assert.equal(d.length, DRILL_SIZE);
  assert.deepEqual([...new Set(d.map((i) => i.cat))].sort(), ["th", "vb"]);
  assert.ok(d.some((i) => i.type === "pairsay") && d.some((i) => i.type === "listen") && d.some((i) => i.type === "word"));
  assert.equal(new Set(d.map(itemKey)).size, d.length);
  // Ưu tiên cặp có đúng âm bị lỗi: V → B thì cặp vb chứa /v/
  for (const i of d.filter((x) => x.cat === "vb" && x.type !== "word")) assert.match(i.d[2] + i.d[3], /v/);
  // Lỗi trọng âm (không có cặp từ) vẫn ra câu
  store.save.errs = { "Sai trọng âm": 3 };
  assert.ok(errDrill(store.save).every((i) => i.cat === "stress") && errDrill(store.save).length >= 4);
});
