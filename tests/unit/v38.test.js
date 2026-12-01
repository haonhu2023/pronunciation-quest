// v3.8: nói cho máy phân biệt cặp từ, báo cáo tuần, luyện đúng lỗi của tôi.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { scorePair } from "../../src/engine/scoring.js";
import { store, WORLDS, stageItems, logErr, logErrs, errCountToday, ERR_LOG_MAX } from "../../src/engine/game.js";
import { defaultSave, normalize } from "../../src/engine/storage.js";
import { buildSession, errDrill, topErrors, DRILL_SIZE } from "../../src/engine/session.js";
import { weekReport, showWeekCard, lastWeekEnd } from "../../src/engine/report.js";
import { itemKey, lookup } from "../../src/engine/srs.js";
import { emit } from "../../src/engine/events.js";
import { WEEK_LINES, weekMood, DRILL_LINES } from "../../src/data/humor.js";
import EN from "../../src/i18n/en.js";
import { lastPhone } from "../../src/engine/err-phone.js";
import { moLine } from "../../src/ui/fx.js";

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

test("topErrors: lỗi gần nhất (theo errLog) thắng lỗi nhiều lần nhất trong lịch sử", () => {
  store.save.errs = { "V → B": 20, "TH → T": 1 };
  store.save.errLog = [
    { key: "V → B", ts: at("2026-01-01"), word: "very" },   // lâu rồi, dù tổng số lần cao hơn
    { key: "TH → T", ts: at("2026-11-27"), word: "think" }  // mới gần đây
  ];
  const top = topErrors(store.save, 1);
  assert.deepEqual(top.map((e) => e.cat), ["th"]);
  assert.equal(top[0].key, "TH → T");
});

test("topErrors: không có errLog thì xếp theo số lần như cũ (dữ liệu cũ, tương thích ngược)", () => {
  store.save.errs = { "V → B": 7, "TH → T": 4 };
  assert.deepEqual(topErrors(store.save).map((e) => e.cat), ["vb", "th"]);
});

test("errDrill: câu đọc từ cũng ưu tiên đúng âm bị lỗi (words), không chỉ cặp từ (pairs)", () => {
  store.save.errs = { "TH → T": 9 };
  const words = errDrill(store.save).filter((i) => i.type === "word");
  assert.ok(words.length > 0);
  for (const i of words) assert.match(i.d[1], /θ|ð/); // IPA ở d[1] phải chứa âm TH
});

test("logErr: ghi vào errLog kèm thời gian và từ, giới hạn đúng ERR_LOG_MAX mục", () => {
  for (let k = 0; k < ERR_LOG_MAX + 5; k++) logErr({ key: "V → B", word: "very" + k }, at("2026-11-01") + k);
  assert.equal(store.save.errLog.length, ERR_LOG_MAX);
  assert.equal(store.save.errLog[store.save.errLog.length - 1].word, "very" + (ERR_LOG_MAX + 4));
});

test("errCountToday: chỉ đếm lỗi xảy ra trong đúng ngày hôm nay", () => {
  store.save.errLog = [
    { key: "V → B", ts: at("2026-11-27"), word: "very" },
    { key: "V → B", ts: at("2026-11-28"), word: "vest" }
  ];
  assert.equal(errCountToday(store.save, "V → B", at("2026-11-28") + 3600_000), 1);
});

test("moLine: trong bài luyện lỗi (mode drill) thì nhắc đúng từ; ngoài drill thì dùng câu chung", () => {
  store.save.errLog = [{ key: "V → B", ts: Date.now(), word: "very" }];
  const inDrill = moLine(40, { errKey: "V → B", word: "very", mode: "drill" });
  assert.match(inDrill, /very/);
  const outside = moLine(40, { errKey: "V → B", word: "very", mode: "stage" });
  assert.ok(!outside.includes("“very”"));
});

// ---------- v3.11.1: sửa theo bản rà soát (thời điểm ghi lỗi, âm đích, xếp hạng, phân bổ câu, dữ liệu nhập) ----------
const seedErr = (key, word, lost = null, n = 4) => {
  store.save.errs = { [key]: n };
  store.save.errLog = [{ key, ts: Date.now(), word, lost }];
};
const wordsOf = (d) => d.filter((i) => i.type === "word");

test("logErrs: ghi đúng thời điểm truyền vào (forEach(logErr) cũ ghi chỉ số mảng 0, 1… = năm 1970)", () => {
  const now = at("2026-12-01");
  logErrs([{ key: "TH → T", word: "think" }, { key: "TH → T", word: "three" }], now);
  assert.deepEqual(store.save.errLog.map((e) => e.ts), [now, now]);
  // Gọi mặc định: thời điểm hiện tại
  logErrs([{ key: "V → B", word: "very" }]);
  assert.ok(Date.now() - store.save.errLog.at(-1).ts < 5000);
  assert.equal(store.save.errs["TH → T"], 2);
});

test("logErr: lưu cả âm bị mất (lost) khi analyze() xác định được", () => {
  logErr({ key: "Bỏ âm cuối", word: "book", lost: "k" }, at("2026-12-01"));
  assert.deepEqual(store.save.errLog[0], { key: "Bỏ âm cuối", ts: at("2026-12-01"), word: "book", lost: "k" });
});

test("topErrors: total là tổng của cả nhóm, keyCount là số lần của đúng lỗi đại diện", () => {
  store.save.errs = { "TH → T": 5, "TH → D": 1 };
  store.save.errLog = [{ key: "TH → D", ts: at("2026-12-01"), word: "this" }];
  const [top] = topErrors(store.save, 1);
  assert.deepEqual([top.key, top.keyCount, top.total], ["TH → D", 1, 6]);
});

test("topErrors: trùng mốc thời gian thì lỗi ghi sau thắng; ts rác bị bỏ qua", () => {
  const ts = at("2026-12-01");
  store.save.errs = { "TH → T": 2, "TH → D": 2 };
  store.save.errLog = [{ key: "TH → T", ts }, { key: "TH → D", ts }, { key: "TH → T", ts: "x" }];
  assert.equal(topErrors(store.save, 1)[0].key, "TH → D");
});

test("topErrors: hai nhóm cùng lúc thì nhóm có tổng lỗi lớn hơn đứng trước", () => {
  const ts = at("2026-12-01");
  store.save.errs = { "V → B": 2, "W → V": 2, "TH → T": 3 };
  store.save.errLog = [{ key: "TH → T", ts }, { key: "V → B", ts }];
  assert.deepEqual(topErrors(store.save).map((e) => [e.cat, e.total]), [["vb", 4], ["th", 3]]);
});

test("errDrill: lỗi bỏ sót từ KHÔNG bị xếp vào nhóm âm cuối", () => {
  store.save.errs = { "Bỏ sót từ": 9 };
  assert.deepEqual(topErrors(store.save), []);
  assert.deepEqual(errDrill(store.save), []);
});

test("errDrill: phân bổ câu - 2 nhóm: 4/8 câu đọc từ; 1 nhóm: 5/8", () => {
  store.save.errs = { "V → B": 7, "TH → T": 4 };
  let d = errDrill(store.save);
  assert.equal(d.length, DRILL_SIZE);
  assert.equal(wordsOf(d).length, 4);
  for (const cat of ["vb", "th"]) assert.equal(wordsOf(d).filter((i) => i.cat === cat).length, 2);
  store.save.errs = { "TH → T": 4 };
  d = errDrill(store.save);
  assert.equal(d.length, DRILL_SIZE);
  assert.equal(wordsOf(d).length, 5);
  assert.equal(new Set(d.map(itemKey)).size, d.length);
});

test("errDrill: âm cuối lấy đúng âm của từ vừa đọc sai (/k/, /d/), không mặc định /t/", () => {
  seedErr("Bỏ âm cuối", "book", "k");
  for (const i of wordsOf(errDrill(store.save))) assert.equal(lastPhone(i.d[1]), "k");
  // Từ không có trong dữ liệu nhưng biết chữ bị mất
  seedErr("Bỏ âm cuối", "xyz", "d");
  for (const i of wordsOf(errDrill(store.save))) assert.equal(lastPhone(i.d[1]), "d");
  // Azure chỉ rõ âm
  seedErr("Bỏ âm cuối /d/", "road");
  for (const i of wordsOf(errDrill(store.save))) assert.equal(lastPhone(i.d[1]), "d");
});

test("errDrill: đuôi -ed và -s theo đúng cách đọc của từ (/t/ hay /d/, /z/)", () => {
  seedErr("Bỏ đuôi -ed", "walked");
  for (const i of wordsOf(errDrill(store.save))) assert.equal(lastPhone(i.d[1]), "t");
  seedErr("Bỏ đuôi -ed", "played");
  for (const i of wordsOf(errDrill(store.save))) assert.equal(lastPhone(i.d[1]), "d");
  seedErr("Bỏ đuôi -s", "dogs");
  for (const i of wordsOf(errDrill(store.save))) assert.equal(lastPhone(i.d[1]), "z");
});

test("errDrill: không đủ dữ liệu để biết âm thì KHÔNG lọc theo âm đoán (dùng cả nhóm)", () => {
  // -ed: chữ "ed" không cho biết đọc /t/, /d/ hay /ɪd/
  seedErr("Bỏ đuôi -ed", "xyz", "ed");
  const seen = new Set();
  for (let k = 0; k < 20; k++) for (const i of wordsOf(errDrill(store.save))) seen.add(lastPhone(i.d[1]));
  assert.ok(seen.size >= 3, `phải trải trên nhiều âm cuối, được ${[...seen]}`);
  // Âm cuối, không có từ lẫn chữ bị mất (dữ liệu cũ)
  store.save.errs = { "Bỏ âm cuối": 4 }; store.save.errLog = [];
  const seen2 = new Set();
  for (let k = 0; k < 20; k++) for (const i of wordsOf(errDrill(store.save))) seen2.add(lastPhone(i.d[1]));
  assert.ok(seen2.size >= 3, `phải trải trên nhiều âm cuối, được ${[...seen2]}`);
});

test("errCountToday: lặp lại lỗi lần thứ hai trong cùng ngày thì đếm 2", () => {
  logErr({ key: "V → B", word: "very" }, at("2026-12-01"));
  logErr({ key: "V → B", word: "vest" }, at("2026-12-01") + 60_000);
  assert.equal(errCountToday(store.save, "V → B", at("2026-12-01") + 3600_000), 2);
});

test("normalize: errLog thiếu, sai kiểu hoặc có mục rác (bản sao lưu) không làm hỏng app", () => {
  assert.deepEqual(normalize({}).errLog, []);
  assert.deepEqual(normalize({ errLog: "x" }).errLog, []);
  const s = normalize({ errs: { "V → B": 3 }, errLog: [null, 5, { key: 1, ts: 1 }, { key: "V → B", ts: "x" }, { key: "", ts: 1 },
    { key: "V → B", ts: 7, word: 3, lost: {} }, { key: "V → B", ts: 8, word: "very", lost: "y" }] });
  assert.deepEqual(s.errLog, [{ key: "V → B", ts: 7, word: null, lost: null }, { key: "V → B", ts: 8, word: "very", lost: "y" }]);
  assert.equal(topErrors(s)[0].cat, "vb");
  const many = normalize({ errLog: Array.from({ length: ERR_LOG_MAX + 50 }, (_, k) => ({ key: "V → B", ts: k })) }).errLog;
  assert.equal(many.length, ERR_LOG_MAX);
  assert.equal(many.at(-1).ts, ERR_LOG_MAX + 49); // giữ mục mới nhất
});

test("moLine: cả Mo Hiền và Mo Cà khịa đều nhắc đúng từ trong drill; từ được escape", () => {
  for (const mo of ["hien", "khia"]) {
    store.save.settings = { mo };
    assert.match(moLine(40, { errKey: "TH → T", word: "think", mode: "drill" }), /“think”/);
    assert.ok(!moLine(40, { errKey: "TH → T", word: "think", mode: "review" }).includes("think"));
  }
  const html = moLine(40, { errKey: "TH → T", word: "<b>x</b>", mode: "drill" });
  assert.ok(!html.includes("<b>") && html.includes("&lt;b&gt;"));
});

test("moLine drill: đếm (hôm nay đã N lần) chỉ từ lần thứ 2", () => {
  logErr({ key: "TH → T", word: "think" });
  assert.ok(!/hôm nay/.test(moLine(40, { errKey: "TH → T", word: "think", mode: "drill" })));
  logErr({ key: "TH → T", word: "think" });
  assert.match(moLine(40, { errKey: "TH → T", word: "think", mode: "drill" }), /hôm nay đã 2 lần/);
});

test("bản tiếng Anh của mọi câu DRILL_LINES có đủ và giữ chỗ trống {word}", () => {
  for (const p of Object.keys(DRILL_LINES)) for (const lines of Object.values(DRILL_LINES[p])) for (const vi of lines) {
    assert.ok(vi.includes("{word}"), vi);
    assert.ok(EN[vi] && EN[vi].includes("{word}"), `thiếu hoặc mất {word}: ${vi}`);
  }
  assert.match(EN["(hôm nay đã {n} lần)"], /\{n\}/);
});
