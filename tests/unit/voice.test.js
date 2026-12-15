// v3.15: thế giới "Âm cuối hữu thanh – vô thanh" (voice): dữ liệu, thứ tự, chẩn đoán từ chữ máy nghe và từ Azure.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, WORLDS, CAT_NAME, tierOf, firstKind, stageItems } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";
import { analyze, finalVoicing } from "../../src/engine/analyze.js";
import { interpret } from "../../src/engine/azure-interpret.js";
import { familyOf, ERROR_LINES, DRILL_LINES } from "../../src/data/humor.js";
import { BOSSES } from "../../src/engine/modes.js";
import { topErrors, errDrill, FAMILY_CAT } from "../../src/engine/session.js";
import { ACCIDENTS } from "../../src/data/worlds.js";
import { PROFILES } from "../../src/data/profiles.js";

beforeEach(() => { store.save = defaultSave(); });
const voice = WORLDS.find((w) => w.cat === "voice");
const DEV = { b: "p", d: "t", "ɡ": "k", v: "f", z: "s", "dʒ": "tʃ" };
const lastPhone = (ipa) => (ipa.replace(/\//g, "").match(/(dʒ|tʃ|[^ˈˌː])$/) || [])[0];

test("thế giới voice: đủ nội dung, 3 bậc, đứng sau Nguyên âm đôi và trước Boss, có boss, thẻ tai nạn, hồ sơ", () => {
  assert.ok(voice && CAT_NAME.voice && BOSSES.voice && BOSSES.voice.lines.win);
  assert.equal(firstKind(voice), "listen");
  assert.ok(voice.pairs.length >= 26); assert.equal(voice.words.length, 30); assert.equal(voice.sentences.length, 15);
  for (const arr of [voice.pairs, voice.words, voice.sentences]) for (const t of [1, 2, 3]) assert.ok(arr.some((d) => tierOf(d) === t), `thiếu bậc ${t}`);
  assert.ok(ACCIDENTS.filter((a) => a.cat === "voice").length >= 2);
  const cats = WORLDS.map((w) => w.cat);
  assert.equal(cats[cats.indexOf("diph") + 1], "voice");
  assert.equal(cats.at(-1), "mix");
  for (const id of ["intl", "east", "zh", "es"]) assert.ok(PROFILES[id].priority.voice > 0, id);
});

test("mỗi cặp chỉ khác ở âm CUỐI: một bên hữu thanh, một bên vô thanh cùng vị trí cấu âm (theo IPA từ CMUdict)", () => {
  for (const [a, b, ia, ib] of voice.pairs) {
    const pa = lastPhone(ia), pb = lastPhone(ib);
    assert.ok(DEV[pb] === pa || DEV[pa] === pb, `${a} ${ia} / ${b} ${ib}`);
    // phần trước âm cuối giống nhau (chỉ khác âm cuối)
    const stem = (s) => s.replace(/\//g, "").slice(0, -lastPhone(s).length);
    assert.equal(stem(ia), stem(ib), `${a}/${b}`);
  }
});

test("analyze: đọc âm cuối hữu thanh thành vô thanh (và ngược lại) được gọi đúng tên ở hầu hết các cặp", () => {
  let dev = 0, voi = 0;
  for (const [a, b, ia, ib] of voice.pairs) {
    const voicedFirst = DEV[lastPhone(ia)] === lastPhone(ib);
    const [v, u] = voicedFirst ? [a, b] : [b, a];
    if (analyze(v, u)?.key === "Âm cuối hữu thanh → vô thanh") dev++;
    if (analyze(u, v)?.key === "Âm cuối vô thanh → hữu thanh") voi++;
  }
  assert.equal(dev, voice.pairs.length, `hữu → vô: ${dev}/${voice.pairs.length}`);
  assert.equal(voi, voice.pairs.length, `vô → hữu: ${voi}/${voice.pairs.length}`);
  // máy ghi chính tả lệch một chữ vẫn nhận ra (wide → "white", ride → "right")
  assert.equal(analyze("wide", "white").key, "Âm cuối hữu thanh → vô thanh");
  assert.equal(analyze("ride", "right").key, "Âm cuối hữu thanh → vô thanh");
});

test("không gọi nhầm: 'ng'/'nk' là âm mũi, lỗi khác vẫn như cũ, và mọi chẩn đoán voice ở thế giới khác đều đúng là cặp hữu/vô thanh cuối", () => {
  assert.equal(finalVoicing("thing", "tink"), null);
  assert.equal(finalVoicing("think", "thing"), null);
  assert.equal(analyze("seat", "see").key, "Bỏ âm cuối");
  assert.equal(analyze("walked", "walk").key, "Bỏ đuôi -ed");
  assert.equal(analyze("think", "tink").key, "TH → T");
  assert.equal(analyze("bag", "beg").key !== "Âm cuối hữu thanh → vô thanh", true);
  for (const w of WORLDS.filter((x) => x.pairs && x.cat !== "voice")) for (const [a, b, ia, ib] of w.pairs) for (const [t, h, it, ih] of [[a, b, ia, ib], [b, a, ib, ia]]) {
    const k = analyze(t, h)?.key || "";
    if (!/^Âm cuối (hữu|vô) thanh/.test(k)) continue;
    const pt = lastPhone(it), ph = lastPhone(ih);
    assert.ok(DEV[pt] === ph || DEV[ph] === pt, `${w.id}: ${t} > ${h} bị gọi là "${k}" (${it} ${ih})`);
  }
});

test("familyOf/FAMILY_CAT: lỗi âm cuối hữu/vô thanh thuộc họ voice, có câu Mo; errDrill ra bài của đúng thế giới", () => {
  for (const k of ["Âm cuối hữu thanh → vô thanh", "Âm cuối vô thanh → hữu thanh"]) assert.equal(familyOf(k), "voice", k);
  assert.equal(familyOf("Bỏ âm cuối"), "final");
  assert.equal(FAMILY_CAT.voice, "voice");
  for (const p of ["hien", "khia"]) { assert.ok(ERROR_LINES[p].voice.length >= 1); assert.ok(DRILL_LINES[p].voice[0].includes("{word}")); }
  store.save.errs = { "Âm cuối hữu thanh → vô thanh": 4 };
  assert.deepEqual(topErrors(store.save).map((e) => e.cat), ["voice"]);
  const d = errDrill(store.save);
  assert.ok(d.length >= 6 && d.every((i) => i.cat === "voice"));
  assert.equal(stageItems(voice, "listen").length, 5);
});

test("Azure: âm vị cuối từ /ɡ/ → /k/ là lỗi hữu → vô thanh; cùng lỗi ở ĐẦU từ thì không", () => {
  const P = (Phoneme, acc, got) => ({ Phoneme, PronunciationAssessment: { AccuracyScore: acc, NBestPhonemes: [{ Phoneme: got || Phoneme, Score: 80 }] } });
  const res = (phs) => ({ NBest: [{ PronunciationAssessment: { AccuracyScore: 60 }, Words: [{ Word: "x", PronunciationAssessment: { AccuracyScore: 60, ErrorType: "None" }, Phonemes: phs }] }] });
  assert.deepEqual(interpret(res([P("b", 95), P("æ", 95), P("ɡ", 30, "k")]), false).errs.map((e) => e.key), ["Âm cuối hữu thanh → vô thanh"]);
  assert.deepEqual(interpret(res([P("s", 95), P("iː", 95), P("t", 30, "d")]), false).errs.map((e) => e.key), ["Âm cuối vô thanh → hữu thanh"]);
  assert.deepEqual(interpret(res([P("b", 30, "p"), P("æ", 95), P("ɡ", 95)]), false).errs.map((e) => e.key), ["/b/ → /p/"]);
});
