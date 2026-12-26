import { test } from "node:test";
import assert from "node:assert/strict";
import { fixFor, fixedWords, wordIpa } from "../../src/engine/fix.js";
import { phonesFromError } from "../../src/engine/err-phone.js";
import { SUBS, analyze } from "../../src/engine/analyze.js";
import { review } from "../../src/engine/srs.js";
import { defaultSave } from "../../src/engine/storage.js";
import { WORLDS } from "../../src/data/worlds.js";
import { t, setLang, loadLang, gloss } from "../../src/i18n/index.js";

const D = (s) => new Date(`${s}T09:00:00`).getTime();
test("mọi lỗi thay âm đều có cách tự kiểm; lỗi không chắc thì không bịa", () => {
  for (const k of new Set(SUBS.map((s) => s[2]))) assert.ok(fixFor({ key: k }), k);
  for (const k of ["Bỏ sót từ", "Đọc đều đều", "Thêm /s/ thừa"]) assert.equal(fixFor({ key: k }), null);
  assert.equal(fixFor(null), null);
});
test("cách tự kiểm đúng với âm: hữu thanh thì rung, vô thanh thì không, theo phiên âm của từ", () => {
  assert.match(fixFor({ key: "Z → S" }).check, /phải thấy rung/);
  assert.match(fixFor({ key: "S → Z" }).check, /không được rung/);
  assert.match(fixFor({ key: "TH → T" }, wordIpa("this")).check, /cổ thấy rung/);
  assert.match(fixFor({ key: "TH → T" }, wordIpa("think")).check, /Soi gương/);
  assert.match(fixFor(analyze("late", "lay"), wordIpa("late")).check, /hơi bật ra/);
});
test("nguyên âm dài/ngắn: pool, good chỉ cặp /uː/–/ʊ/; sheep, ship vẫn là /iː/–/ɪ/", () => {
  const L = "Nguyên âm dài → ngắn", N = "Nguyên âm ngắn → dài";
  assert.deepEqual(phonesFromError(L, "/puːl/"), { target: "uː", produced: "ʊ" });
  assert.deepEqual(phonesFromError(L, "/ʃiːp/"), { target: "iː", produced: "ɪ" });
  assert.deepEqual(phonesFromError(N, "/ɡʊd/"), { target: "ʊ", produced: "uː" });
  assert.deepEqual(phonesFromError(N, "/ʃɪp/"), { target: "ɪ", produced: "iː" });
  assert.deepEqual(phonesFromError(L), { target: "iː", produced: "ɪ" });
  assert.equal(wordIpa("constructor"), ""); assert.equal(wordIpa(undefined), "");
});
test("từ đã nhớ: chỉ tính khi từng sai và đọc đúng lại cách ngày; đúng ngay trong buổi chưa tính", () => {
  const s = defaultSave(), w = WORLDS.find((x) => x.id === "th"), it = { type: "word", d: w.words[0], cat: "th", w: "th" }, other = { ...it, d: w.words[1] };
  s.errLog.push({ key: "TH → T", ts: 1, word: w.words[0][0] });
  review(s, it, 90, D("2026-12-01")); assert.deepEqual(fixedWords(s), []);
  review(s, it, 90, D("2026-12-04")); assert.deepEqual(fixedWords(s), [w.words[0][0]]);
  review(s, other, 90, D("2026-12-01")); review(s, other, 90, D("2026-12-04")); assert.equal(fixedWords(s).length, 1); // chưa từng sai
  review(s, it, 30, D("2026-12-11")); assert.deepEqual(fixedWords(s), []); // sai lại thì rút ra
});
test("nghĩa câu dùng ngay hiện ở tiếng Tây Ban Nha; giao diện tiếng Anh thì không cần", async () => {
  await loadLang("es"); await loadLang("en");
  setLang("es", "intl"); assert.equal(gloss("Rất vui được gặp bạn."), "Mucho gusto."); assert.equal(gloss("nghĩa không có"), "");
  setLang("en", "intl"); assert.equal(gloss("Rất vui được gặp bạn."), "");
  setLang("vi", "vi"); assert.equal(gloss("Rất vui được gặp bạn."), "Rất vui được gặp bạn."); assert.ok(t("Sửa ngay"));
});
