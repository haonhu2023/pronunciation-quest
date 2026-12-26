// 🧠 Bộ chấm âm vị trên máy (engine/phone-score.js): dữ liệu thật (3 câu SpeechOcean762 đã chạy qua mô hình) + kiểm thuần.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TOKENS, CLASSES, THRESH, emitter, ctcLL, buildUnits, scoreUnits, isFlagged, toAssessment, targetWords, tokenize,
  selectLogProbs, speechFrames, assessLogProbs, phoneScore } from "../../src/engine/phone-score.js";
import { interpret } from "../../src/engine/azure-interpret.js";
import { ARPA } from "../../src/data/arpa.js";
import { WORLDS, TWISTERS } from "../../src/data/worlds.js";
import { build, OUT_ARPA } from "../../tools/build-data.mjs";

const FX = JSON.parse(fs.readFileSync(new URL("../fixtures/phone-lp.json", import.meta.url), "utf8"));
const lpOf = (u) => { const b = Buffer.from(u.lp, "base64"); return Float32Array.from(new Int16Array(b.buffer, b.byteOffset, b.length / 2), (x) => x / 1000); };
const run = (u) => scoreUnits(emitter(lpOf(u), u.T), buildUnits(u.words));
const fx = (text) => FX.utts.find((u) => u.text === text);

test("dữ liệu thật: câu đọc tốt không bị báo lỗi nào", () => {
  assert.equal(FX.V, TOKENS.length);
  assert.deepEqual(run(fx("TWO SIX FOUR EIGHT")).filter(isFlagged), []);
});

test("dữ liệu thật: 'three' đọc thành 'sree' → /θ/ → /s/, interpret() gọi đúng tên lỗi và đúng từ", () => {
  const u = fx("SEVEN THREE FOUR TWO"), r = run(u), bad = r.filter(isFlagged);
  assert.equal(bad.length, 1);
  assert.equal(bad[0].phone, "TH"); assert.equal(bad[0].heard, "S"); assert.equal(u.words[bad[0].word].text, "three");
  const a = interpret(toAssessment(u.words, r), true);
  assert.deepEqual(a.errs.map((e) => [e.key, e.word]), [["/θ/ → /s/", "three"]]);
  assert.ok(a.score >= 80 && a.score < 100, "chỉ một âm sai nên điểm câu vẫn cao");
});

test("dữ liệu thật: 'up' bị nuốt /p/ → 'Bỏ âm cuối /p/'", () => {
  const u = fx("ALICE GIVE UP BOXING"), r = run(u);
  assert.deepEqual(r.filter(isFlagged).map((p) => [u.words[p.word].text, p.phone, p.heard]), [["up", "P", "-"]]);
  const a = interpret(toAssessment(u.words, r), true);
  assert.equal(a.errs[0].key, "Bỏ âm cuối /p/"); assert.equal(a.errs[0].word, "up");
});

// Ma trận log-xác suất giả: mỗi khung một token gần như chắc chắn (p = 0.97), còn lại chia đều.
function fake(frames) {
  const V = TOKENS.length, lp = new Float32Array(frames.length * V);
  frames.forEach((tok, t) => { const j = TOKENS.indexOf(tok); assert.ok(j >= 0, tok);
    for (let k = 0; k < V; k++) lp[t * V + k] = Math.log(k === j ? 0.97 : 0.03 / (V - 1)); });
  return { lp, T: frames.length };
}
const say = (...toks) => fake(["<pad>", ...toks.flatMap((x) => [x, "<pad>"])]);
const W = (text, phones) => ({ text, phones: phones.split(" ") });

test("thuần: đọc đúng thì mọi âm gop = 0; thay âm và bỏ âm cuối được nhận ra", () => {
  const think = [W("think", "TH IH1 NG K")];
  let { lp, T } = say("θ", "ɪ", "ŋ", "k");
  assert.ok(scoreUnits(emitter(lp, T), buildUnits(think)).every((p) => p.gop === 0));
  ({ lp, T } = say("s", "ɪ", "ŋ", "k"));
  const r = scoreUnits(emitter(lp, T), buildUnits(think));
  assert.equal(r[0].heard, "S"); assert.ok(isFlagged(r[0])); assert.ok(r.slice(1).every((p) => !isFlagged(p)));
  ({ lp, T } = say("b", "æ"));
  const bag = scoreUnits(emitter(lp, T), buildUnits([W("bag", "B AE1 G")]));
  assert.equal(bag[2].heard, "-"); assert.ok(isFlagged(bag[2]));
  assert.equal(interpret(toAssessment([W("bag", "B AE1 G")], bag), false).errs[0].key, "Bỏ âm cuối /ɡ/");
});

test("thuần: âm cuối hữu thanh đọc thành vô thanh (bag → back) ra đúng lỗi của thế giới 12", () => {
  const { lp, T } = say("b", "æ", "k"), words = [W("bag", "B AE1 G")];
  const a = interpret(toAssessment(words, scoreUnits(emitter(lp, T), buildUnits(words))), false);
  assert.equal(a.errs[0].key, "Âm cuối hữu thanh → vô thanh");
});

test("thuần: nguyên âm + R là một đơn vị (ɔːɹ); đọc nhẹ nguyên âm không nhấn không bị bắt lỗi", () => {
  const four = [W("four", "F AO1 R")];
  let { lp, T } = say("f", "ɔːɹ");
  assert.ok(scoreUnits(emitter(lp, T), buildUnits(four)).every((p) => !isFlagged(p)), "ɔːɹ một ký hiệu vẫn là đúng");
  ({ lp, T } = say("f", "ɔː"));
  const noR = scoreUnits(emitter(lp, T), buildUnits(four));
  assert.ok(isFlagged(noR[2]) && noR[2].phone === "R" && noR[2].heard === "-", "bỏ R thì lỗi thuộc về R");
  assert.ok(!isFlagged(noR[1]), "nguyên âm vẫn đúng");
  const to = [W("to", "T UW1")];
  ({ lp, T } = say("t", "ə"));
  assert.ok(scoreUnits(emitter(lp, T), buildUnits(to)).every((p) => !isFlagged(p)), "'to' đọc nhẹ /tə/ là tự nhiên");
});

test("thuần: ctcLL – chuỗi đúng có khả năng cao nhất; khoảng lặng không phải tiếng nói", () => {
  const { lp, T } = say("k", "æ", "t"), E = emitter(lp, T);
  const ok = ctcLL(E, ["K", "AE", "T"]);
  for (const alt of [["K", "AE"], ["K", "EH", "T"], ["G", "AE", "T"], []]) assert.ok(ctcLL(E, alt) < ok, alt.join());
  const sil = fake(Array(20).fill("<pad>"));
  assert.equal(speechFrames(sil.lp, sil.T), 0);
  assert.equal(assessLogProbs(sil.lp, sil.T, "cat"), null);
});

test("selectLogProbs: cắt đúng cột và chuẩn hóa lại thành phân bố xác suất", () => {
  const Vfull = 5, T = 2, logits = Float32Array.from([1, 2, 3, 4, 5, 0, 0, 9, 0, 0]);
  const lp = selectLogProbs(logits, T, Vfull, [0, 2, 4]);
  for (let t = 0; t < T; t++) { const s = [0, 1, 2].reduce((a, j) => a + Math.exp(lp[t * 3 + j]), 0); assert.ok(Math.abs(s - 1) < 1e-5); }
  assert.ok(lp[1] > lp[0] && lp[2] > lp[1]);
});

test("toAssessment: cùng dạng JSON Azure; điểm âm 100 khi đúng, < 60 khi bị báo lỗi; ngưỡng đủ cho mọi âm", () => {
  for (const p of Object.keys(CLASSES)) { assert.ok(THRESH.sub[p] < 0 && THRESH.del[p] < 0, p); }
  assert.equal(phoneScore({ phone: "TH", gop: 0, heard: "TH" }), 100);
  assert.ok(phoneScore({ phone: "TH", gop: THRESH.sub.TH - 0.01, heard: "S" }) < 60);
  assert.ok(phoneScore({ phone: "TH", gop: THRESH.sub.TH + 0.5, heard: "S" }) >= 60);
  const j = toAssessment([W("cat", "K AE1 T")], [{ phone: "K", word: 0, gop: 0, heard: "K" }, { phone: "AE", word: 0, gop: 0, heard: "AE" }, { phone: "T", word: 0, gop: 0, heard: "T" }]);
  assert.equal(j.NBest[0].Words[0].Phonemes.map((p) => p.Phoneme).join(""), "kæt");
  assert.equal(j.NBest[0].PronunciationAssessment.AccuracyScore, 100);
});

test("phiên âm: mọi từ/câu đọc được trong game đều có ARPAbet (trừ câu có tên riêng); arpa.js khớp nguồn", () => {
  assert.equal(fs.readFileSync(OUT_ARPA, "utf8"), build().arpaCode, "hãy chạy: npm run build:data");
  let total = 0, missing = [];
  for (const w of WORLDS) for (const k of ["words", "sentences"]) for (const d of w[k] || []) {
    total++; if (!targetWords(d[0])) missing.push(d[0]);
  }
  for (const tw of TWISTERS) { total++; if (!targetWords(tw[0])) missing.push(tw[0]); }
  assert.ok(missing.length <= total * 0.03, `quá nhiều câu không chấm được: ${missing.join(" | ")}`);
  assert.deepEqual(tokenize("I can't go, Larry!"), ["i", "can't", "go", "larry"]);
  assert.equal(ARPA.think, "TH IH1 NG K");
});

test("điểm từ: có âm bị báo lỗi thì chưa đạt (think → sink), từ bị nuốt gần hết thì là bỏ sót", () => {
  const go = (words, ...toks) => { const { lp, T } = say(...toks); return interpret(toAssessment(words, scoreUnits(emitter(lp, T), buildUnits(words))), words.length > 1); };
  const think = [W("think", "TH IH1 NG K")];
  assert.equal(go(think, "θ", "ɪ", "ŋ", "k").score, 100);
  const sink = go(think, "s", "ɪ", "ŋ", "k");
  assert.ok(sink.score < 75 && sink.score >= 55, `think → sink: ${sink.score}`);
  const s = go([W("see", "S IY1"), W("meeting", "M IY1 T IH0 NG")], "s", "iː", "ɪ");
  assert.equal(s.words[1].type, "Omission");
  assert.equal(s.errs[0].key, "Bỏ sót từ");
  assert.ok(s.score <= 50);
});
test("điểm từ: lỗi lạ (k → p, thường do máy nghe nhầm) chỉ gợi ý, không chặn mức đạt", () => {
  const cloud = [W("cloud", "K L AW1 D")], { lp, T } = say("p", "l", "aʊ", "d");
  const a = interpret(toAssessment(cloud, scoreUnits(emitter(lp, T), buildUnits(cloud))), false);
  assert.ok(a.errs.length === 1 && a.score >= 75, String(a.score));
});
