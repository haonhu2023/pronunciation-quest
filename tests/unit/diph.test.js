// v3.14: thế giới "Nguyên âm đôi & /ɜː/" (diph): dữ liệu, thứ tự, phân loại lỗi, chẩn đoán từ chữ máy nghe được.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, WORLDS, CAT_NAME, tierOf, firstKind, stageItems } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";
import { analyze } from "../../src/engine/analyze.js";
import { familyOf, ERROR_LINES, DRILL_LINES } from "../../src/data/humor.js";
import { BOSSES } from "../../src/engine/modes.js";
import { topErrors, errDrill, FAMILY_CAT } from "../../src/engine/session.js";
import { ACCIDENTS } from "../../src/data/worlds.js";

beforeEach(() => { store.save = defaultSave(); });
const diph = WORLDS.find((w) => w.cat === "diph");

test("thế giới diph: đủ nội dung, 3 bậc, hai từ của mỗi cặp đọc khác nhau, có boss và thẻ tai nạn", () => {
  assert.ok(diph && CAT_NAME.diph && BOSSES.diph);
  assert.equal(firstKind(diph), "listen");
  assert.ok(diph.pairs.length >= 20); assert.equal(diph.words.length, 30); assert.equal(diph.sentences.length, 15);
  for (const arr of [diph.pairs, diph.words, diph.sentences]) for (const t of [1, 2, 3]) assert.ok(arr.some((d) => tierOf(d) === t), `thiếu bậc ${t}`);
  for (const [a, b, ia, ib] of diph.pairs) assert.notEqual(ia, ib, `${a}/${b} đọc giống nhau`);
  assert.ok(ACCIDENTS.filter((a) => a.cat === "diph").length >= 1);
  const cats = WORLDS.map((w) => w.cat);
  assert.ok(cats.indexOf("diph") > cats.indexOf("rhythm") && cats.at(-1) === "mix");
});

test("IPA của cặp thật sự khác nhau ở nguyên âm: có nguyên âm đôi hoặc /ɜː/ trong ít nhất một từ của cặp", () => {
  const re = /eɪ|aɪ|oʊ|aʊ|ɔɪ|ɝ|ɜː/;
  for (const [a, b, ia, ib] of diph.pairs) assert.ok(re.test(ia + ib), `${a}/${b}: ${ia} ${ib}`);
});

test("familyOf: lỗi nguyên âm đôi và /ɜː/ thuộc họ diph (kể cả khóa IPA của Azure), không còn lẫn vào vowel", () => {
  for (const k of ["Nguyên âm đôi → đơn", "/ɜː/ → nguyên âm khác", "/eɪ/ → /e/", "/aɪ/ chưa chuẩn", "/ɜː/ → /ʌ/"]) assert.equal(familyOf(k), "diph", k);
  assert.equal(familyOf("Nguyên âm dài → ngắn"), "vowel");
  assert.equal(familyOf("/iː/ → /ɪ/"), "vowel");
  assert.equal(FAMILY_CAT.diph, "diph");
  for (const p of ["hien", "khia"]) { assert.ok(ERROR_LINES[p].diph.length >= 1); assert.ok(DRILL_LINES[p].diph[0].includes("{word}")); }
});

test("analyze: nguyên âm đôi đọc thành đơn và /ɜː/ đọc thành âm khác được gọi đúng tên", () => {
  for (const [t, h] of [["wait", "wet"], ["late", "let"], ["pain", "pen"], ["gate", "get"], ["bite", "bit"], ["time", "tim"], ["coat", "cot"], ["hope", "hop"], ["note", "not"], ["found", "fund"]])
    assert.equal(analyze(t, h).key, "Nguyên âm đôi → đơn", `${t} > ${h}`);
  for (const [t, h] of [["bird", "bud"], ["turn", "ton"], ["girl", "gull"], ["work", "walk"], ["shirt", "short"], ["first", "fast"], ["burn", "barn"]])
    assert.equal(analyze(t, h).key, "/ɜː/ → nguyên âm khác", `${t} > ${h}`);
});

test("analyze: 'e' câm và 'w' sau nguyên âm không bị gọi nhầm là bỏ âm cuối hay cụm phụ âm", () => {
  assert.notEqual(analyze("bite", "bit").key, "Bỏ âm cuối");
  assert.notEqual(analyze("hope", "hop").key, "Bỏ âm cuối");
  const now = analyze("now", "no");
  assert.ok(!now || !/Bỏ âm cuối|Bỏ phụ âm trong cụm/.test(now.key), now && now.key);
  // Các lỗi âm cuối thật vẫn được nhận ra
  assert.equal(analyze("seat", "see").key, "Bỏ âm cuối");
  assert.equal(analyze("walked", "walk").key, "Bỏ đuôi -ed");
});

test("errDrill với lỗi diph ra bài luyện của đúng thế giới (cặp từ, đọc từ)", () => {
  store.save.errs = { "Nguyên âm đôi → đơn": 4 };
  assert.deepEqual(topErrors(store.save).map((e) => e.cat), ["diph"]);
  const d = errDrill(store.save);
  assert.ok(d.length >= 6 && d.every((i) => i.cat === "diph"));
  assert.ok(d.some((i) => i.type === "pairsay") && d.some((i) => i.type === "word"));
  assert.equal(stageItems(diph, "listen").length, 5);
});

test("analyze: bỏ 'e' câm (bike → bik) là nguyên âm ngắn thay nguyên âm đôi/dài, không phải bỏ âm cuối", () => {
  for (const [t, h] of [["bike", "bik"], ["cake", "cak"], ["home", "hom"], ["time", "tim"]]) assert.equal(analyze(t, h).key, "Nguyên âm đôi → đơn", t);
  assert.equal(analyze("cute", "cut").key, "Nguyên âm dài → ngắn");
  // Máy đã nghe ra phụ âm cuối thì không được kết luận "bỏ âm cuối" phụ âm đó
  for (const [t, h] of [["nose", "nos"], ["wide", "wid"]]) assert.notEqual(analyze(t, h).key, "Bỏ âm cuối", t);
  assert.equal(analyze("bike", "buy").key, "Bỏ âm cuối");                  // bỏ âm cuối thật vẫn nhận ra
  // "or" thường là /ɔː/: chỉ "wor" mới là /ɜː/
  assert.equal(analyze("work", "walk").key, "/ɜː/ → nguyên âm khác");
  const f = analyze("for", "fall");
  assert.ok(!f || f.key !== "/ɜː/ → nguyên âm khác");
});
