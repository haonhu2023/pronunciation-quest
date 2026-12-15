import { test } from "node:test";
import assert from "node:assert/strict";
import { interpret } from "../../src/engine/azure-interpret.js";

const P = (Phoneme, acc, nb) => ({ Phoneme, PronunciationAssessment: { AccuracyScore: acc, NBestPhonemes: nb || [{ Phoneme, Score: acc }] } });
const W = (Word, acc, phs, ErrorType = "None") => ({ Word, PronunciationAssessment: { AccuracyScore: acc, ErrorType }, Phonemes: phs });
const res = (words, pa = {}) => ({ NBest: [{ PronunciationAssessment: { AccuracyScore: 70, FluencyScore: 80, CompletenessScore: 90, PronScore: 75, ...pa }, Words: words }] });

test("từ: /θ/ nghe thành /t/ và nuốt âm cuối /k/", () => {
  const a = interpret(res([W("think", 50, [P("θ", 30, [{ Phoneme: "t", Score: 85 }]), P("ɪ", 92), P("ŋ", 90), P("k", 35)])]), false);
  assert.equal(a.score, 70); // từ đơn dùng AccuracyScore
  assert.deepEqual(a.errs.map((e) => e.key), ["/θ/ → /t/", "Bỏ âm cuối /k/"]);
  assert.equal(a.words[0].phs[0].got, "t");
  assert.equal(a.phStats.length, 4);
});
test("câu: dùng PronScore, bỏ qua từ thừa, báo từ bị bỏ sót, gộp lỗi trùng", () => {
  const a = interpret(res([
    W("the", 60, [P("ð", 40, [{ Phoneme: "d", Score: 80 }]), P("ə", 90)]),
    W("uh", 0, [], "Insertion"),
    W("this", 0, [], "Omission"),
    W("then", 60, [P("ð", 35, [{ Phoneme: "d", Score: 70 }]), P("ɛ", 90), P("n", 90)])
  ]), true);
  assert.equal(a.score, 75);
  assert.equal(a.words.length, 3);
  const th = a.errs.find((e) => e.key === "/ð/ → /d/");
  assert.equal(th.word, "the, then");
  assert.ok(a.errs.some((e) => e.key === "Bỏ sót từ"));
});
test("âm /ɹ/ của Azure được hiển thị là /r/", () => {
  const a = interpret(res([W("red", 40, [P("ɹ", 30, [{ Phoneme: "l", Score: 80 }]), P("ɛ", 90), P("d", 90)])]), false);
  assert.equal(a.errs[0].key, "/r/ → /l/");
});
test("kết quả rỗng trả về null", () => {
  assert.equal(interpret({ NBest: [] }, false), null);
});
test("câu: Azure báo ngừng hơi sai chỗ và đọc đều đều (chấm ngữ điệu)", () => {
  const brk = (Word, types, intonation = []) => ({ ...W(Word, 90, [P("ə", 90)]),
    PronunciationAssessment: { AccuracyScore: 90, ErrorType: "None", Feedback: { Prosody: { Break: { ErrorTypes: types }, Intonation: { ErrorTypes: intonation } } } } });
  const a = interpret(res([brk("I", []), brk("want", ["UnexpectedBreak"], ["Monotone"]), brk("to", ["UnexpectedBreak"]), brk("go", [])], { ProsodyScore: 55 }), true);
  assert.equal(a.sub.pros, 55);
  assert.ok(a.errs.some((e) => e.key === "Đọc đều đều"));
  assert.equal(a.errs.find((e) => e.key === "Ngắt hơi sai chỗ").word, "want, to");
  // chỉ áp dụng cho câu; từ đơn không có chấm ngữ điệu
  assert.ok(!interpret(res([brk("want", ["UnexpectedBreak"])]), false).errs.some((e) => e.key === "Ngắt hơi sai chỗ"));
});
