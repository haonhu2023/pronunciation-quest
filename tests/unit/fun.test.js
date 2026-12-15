import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PERSONAS, SCORE_LINES, ERROR_LINES, GREETINGS, FREEZE_LINES, familyOf, greetStreak } from "../../src/data/humor.js";
import { SUBS } from "../../src/engine/analyze.js";
import { BOSSES, bossLine } from "../../src/engine/modes.js";
import { WORLDS, ACCIDENTS, TWISTERS } from "../../src/data/worlds.js";
import { CAT_NAME, store } from "../../src/engine/game.js";
import { buildSession, pickAccident, warmupItems, weekKey, twisterOfWeek, SESSION_SIZE, accidentItem } from "../../src/engine/session.js";
import { itemKey, lookup, review } from "../../src/engine/srs.js";
import { makeIcs } from "../../src/engine/ics.js";
import { defaultSave } from "../../src/engine/storage.js";
import { emit } from "../../src/engine/events.js";

beforeEach(() => { store.save = defaultSave(); });
const src = fs.readFileSync(new URL("../../src/engine/analyze.js", import.meta.url), "utf8");
const ANALYZE_KEYS = [...new Set([...SUBS.map((s) => s[2]), ...[...src.matchAll(/key: "([^"]+)"/g)].map((m) => m[1])])];
const AZURE_KEYS = ["/θ/ → /t/", "/ð/ → /d/", "/r/ → /l/", "/ʃ/ → /s/", "/v/ → /b/", "/iː/ → /ɪ/", "/æ/ chưa chuẩn", "Bỏ âm cuối /k/", "Bỏ sót từ", "Đọc đều đều", "Ngắt hơi sai chỗ", "/ŋ/ chưa chuẩn"];

test("Mo: hai tính cách đủ mọi mức điểm, câu chào, câu đóng băng; không câu rỗng", () => {
  for (const p of Object.keys(PERSONAS)) {
    for (const b of ["great", "good", "mid", "low"]) { assert.ok(SCORE_LINES[p][b].length >= 3, `${p}.${b}`); assert.ok(SCORE_LINES[p][b].every((l) => l.trim().length > 5)); }
    assert.ok(GREETINGS[p].new && GREETINGS[p].plain && greetStreak(p, 5).includes("5"));
    assert.ok(FREEZE_LINES[p]);
  }
});
test("Mo: mọi lỗi analyze()/Azure đều thuộc một họ lỗi có câu thoại ở cả hai tính cách", () => {
  for (const k of [...ANALYZE_KEYS, ...AZURE_KEYS]) {
    const f = familyOf(k);
    assert.ok(f, `"${k}" chưa thuộc họ lỗi nào`);
    for (const p of Object.keys(PERSONAS)) assert.ok(ERROR_LINES[p][f] && ERROR_LINES[p][f].length, `${p}: thiếu câu cho họ ${f} ("${k}")`);
  }
  assert.equal(familyOf("TH → T"), "th");
  assert.equal(familyOf("Bỏ đuôi -ed"), "ending");
  assert.equal(familyOf("Chèn nguyên âm vào cụm"), "cluster"); // không nhầm thành "nguyên âm"
  assert.equal(familyOf("Nguyên âm dài → ngắn"), "vowel");
});
test("Mo: không có từ tục hoặc chê người học trong kho câu", () => {
  const all = JSON.stringify({ SCORE_LINES, ERROR_LINES, FREEZE_LINES, b: BOSSES, a: ACCIDENTS }).toLowerCase();
  for (const bad of ["ngu", "dốt", "đần", "shit", "bitch", "fuck", "kém cỏi"]) assert.ok(!new RegExp(`(^|[^a-zà-ỹ])${bad}([^a-zà-ỹ]|$)`).test(all), `có từ "${bad}"`);
});
test("Boss: đủ 9 boss × lời thoại theo máu", () => {
  for (const w of WORLDS) {
    const B = BOSSES[w.cat];
    for (const k of ["half", "low", "win", "lose"]) assert.ok(B.lines[k], `${w.cat}.${k}`);
    assert.equal(bossLine(w.cat, { hp: 100 }), B.taunt);
    assert.equal(bossLine(w.cat, { hp: 50 }), B.lines.half);
    assert.equal(bossLine(w.cat, { hp: 20 }), B.lines.low);
    assert.equal(bossLine(w.cat, { hp: 0, result: "win" }), B.lines.win);
    assert.equal(bossLine(w.cat, { hp: 60, result: "lose" }), B.lines.lose);
  }
});
test("Tai nạn phát âm: đủ 8 nhóm lỗi, có trong lịch ôn, tra ngược được", () => {
  for (const c of Object.keys(CAT_NAME)) assert.ok(ACCIDENTS.some((a) => a.cat === c), c);
  assert.ok(ACCIDENTS.length >= 24);
  const it = accidentItem(ACCIDENTS[0]);
  assert.deepEqual(lookup(itemKey(it)), it);
  assert.equal(review(store.save, it, 40).b, 1);
});
test("Chọn tai nạn: ưu tiên chưa gặp; chơi thử: 3 câu khác nhóm", () => {
  for (const a of ACCIDENTS.slice(1)) store.save.accidents[a.id] = "2026-11-01";
  assert.equal(pickAccident(store.save).id, ACCIDENTS[0].id);
  const w = warmupItems();
  assert.equal(w.length, 3);
  assert.equal(new Set(w.map((x) => x.cat)).size, 3);
});
test("Phiên 5 phút: 8 câu, thẻ đến hạn trước, đúng 1 câu tai nạn, không lặp", () => {
  const th = WORLDS.find((w) => w.id === "th");
  const due = { type: "word", d: th.words[0], cat: "th", w: "th" };
  review(store.save, due, 10, Date.parse("2026-11-01T10:00:00"));
  const s = buildSession(store.save, Date.parse("2026-11-03T10:00:00"));
  assert.equal(s.length, SESSION_SIZE);
  assert.equal(itemKey(s[0]), itemKey(due));
  assert.equal(s.filter((i) => i.type === "accident").length, 1);
  assert.equal(new Set(s.map(itemKey)).size, s.length);
});
test("Tuần ISO và câu líu lưỡi của tuần", () => {
  const T = (d) => Date.parse(`${d}T10:00:00`);
  assert.equal(weekKey(T("2026-11-23")), "2026-W48"); // thứ Hai
  assert.equal(weekKey(T("2026-11-29")), "2026-W48"); // Chủ nhật cùng tuần
  assert.equal(weekKey(T("2026-11-30")), "2026-W49");
  assert.equal(weekKey(T("2027-01-01")), "2026-W53");
  assert.equal(weekKey(T("2021-01-03")), "2020-W53");
  assert.deepEqual(twisterOfWeek(T("2026-11-23")), twisterOfWeek(T("2026-11-29")));
  const seen = new Set(Array.from({ length: 40 }, (_, i) => twisterOfWeek(T("2026-01-05") + i * 7 * 864e5).item.d[0]));
  assert.ok(seen.size >= 10, "các tuần phải ra nhiều câu khác nhau");
  assert.ok(TWISTERS.length >= 16);
});
test("Sự kiện: tai nạn vào Sổ + huy hiệu; líu lưỡi lưu kỷ lục theo tuần", () => {
  const s = store.save;
  const r = emit(s, "accident", { id: ACCIDENTS[0].id });
  assert.ok(r.badges.some((b) => b.id === "accident1"));
  for (const a of ACCIDENTS.slice(1, 10)) emit(s, "accident", { id: a.id });
  assert.ok(s.badges.accident10);
  emit(s, "twister", { score: 70, week: "2026-W48" });
  emit(s, "twister", { score: 92, week: "2026-W48" });
  emit(s, "twister", { score: 50, week: "2026-W48" });
  assert.deepEqual(s.twist, { week: "2026-W48", best: 92 });
  assert.ok(s.badges.twister);
  emit(s, "twister", { score: 40, week: "2026-W49" });
  assert.deepEqual(s.twist, { week: "2026-W49", best: 40 });
});
test("File lịch .ics: lặp hằng ngày đúng giờ, CRLF, dòng ≤ 75 byte, giờ sai bị từ chối", () => {
  const ics = makeIcs({ time: "7:30", url: "https://example.org/pq/", start: new Date(2026, 10, 22) });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.match(ics, /\r\nDTSTART:20261122T073000\r\n/);
  assert.match(ics, /\r\nRRULE:FREQ=DAILY\r\n/);
  assert.match(ics, /BEGIN:VALARM[\s\S]*END:VALARM/);
  for (const line of ics.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75, line);
  assert.ok(!/[^\r]\n/.test(ics), "mọi dòng phải kết thúc bằng CRLF");
  assert.throws(() => makeIcs({ time: "25:00" }), /Giờ/);
});
