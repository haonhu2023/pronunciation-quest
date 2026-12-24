import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { crc32, makeZip, readZip, textOf, toBytes } from "../../src/engine/zip.js";
import { logDay, buildReport, parseReport, pilotSentences, validCode, DAYLOG_MAX } from "../../src/engine/pilot.js";
import { defaultSave, normalize } from "../../src/engine/storage.js";
import { emit } from "../../src/engine/events.js";
import { store, CAT_NAME } from "../../src/engine/game.js";

test("CRC32 khớp giá trị chuẩn", () => {
  assert.equal(crc32(toBytes("123456789")), 0xcbf43926);
  assert.equal(crc32(toBytes("")), 0);
});
test("ZIP: ghi rồi đọc lại đúng nội dung, tên tiếng Việt", () => {
  const audio = new Uint8Array(5000).map((_, i) => (i * 7) & 255);
  const zip = makeZip([{ name: "manifest.json", data: '{"a":1}' }, { name: "01-câu.webm", data: audio }]);
  const files = readZip(zip);
  assert.deepEqual(files.map((f) => f.name), ["manifest.json", "01-câu.webm"]);
  assert.equal(textOf(files[0].data), '{"a":1}');
  assert.deepEqual(files[1].data, audio);
});
test("ZIP do game tạo mở được bằng công cụ chuẩn (unzip/python)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pqzip-"));
  const f = path.join(dir, "t.zip");
  fs.writeFileSync(f, makeZip([{ name: "a.txt", data: "xin chào" }, { name: "b.bin", data: new Uint8Array([1, 2, 3]) }]));
  const out = execFileSync("python3", ["-I", "-c", "import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(z.read('a.txt').decode())", f]).toString().trim();
  assert.equal(out, "xin chào");
});
test("ZIP hỏng hoặc không phải ZIP thì báo lỗi rõ ràng", () => {
  assert.throws(() => readZip(toBytes("hello")), /ZIP/);
  const z = makeZip([{ name: "a.txt", data: "abc" }]);
  z[30 + 5] ^= 0xff; // sửa 1 byte dữ liệu
  assert.throws(() => readZip(z), /CRC/);
});
test("nhật ký ngày: cộng dồn theo ngày, giới hạn số ngày; emit tự ghi", () => {
  const s = defaultSave();
  const D = (d) => new Date(`${d}T10:00:00`).getTime();
  logDay(s, "answer", { score: 90 }, D("2026-11-22"));
  logDay(s, "answer", { score: 40 }, D("2026-11-22"));
  logDay(s, "time", { secs: 500 }, D("2026-11-22"));
  logDay(s, "speed", {}, D("2026-11-22"));
  logDay(s, "answer", { score: 80 }, D("2026-11-23"));
  assert.deepEqual(s.daylog[0], { d: "2026-11-22", secs: 120, answers: 2, correct: 1, modes: { speed: 1 } });
  assert.equal(s.daylog.length, 2);
  for (let i = 0; i < DAYLOG_MAX + 10; i++) logDay(s, "review", {}, D("2027-01-01") + i * 864e5);
  assert.equal(s.daylog.length, DAYLOG_MAX);
  store.save = defaultSave();
  emit(store.save, "answer", { cat: "th", score: 90, type: "word", w: "th" });
  assert.equal(store.save.daylog.length, 1);
});
test("báo cáo thí điểm: chỉ mã + số liệu, không tên/âm thanh/cài đặt; đọc lại được", () => {
  const s = normalize({ xp: 300, diag: "2026-11-01", hist: [{ d: "2026-11-01", skill: { th: 30 } }], errs: { "TH → T": 3 },
    ph: { "θ": { n: 4, sum: 200 } }, settings: { azLimit: 9 }, pilot: { code: "L10A-07", consent: true, joined: "2026-11-01" },
    daylog: [{ d: "2026-11-01", secs: 300, answers: 20, correct: 12, modes: {} }, { d: "2026-11-02", secs: 0, answers: 0, correct: 0, modes: {} }] });
  const r = buildReport(s, "3.3.0", new Date("2026-11-30T00:00:00Z"));
  assert.equal(r.code, "L10A-07");
  assert.equal(r.activeDays, 1);
  assert.deepEqual(r.ph, { "θ": { n: 4, avg: 50 } });
  for (const k of ["settings", "srs", "pilot", "name", "audio"]) assert.equal(r[k], undefined, k);
  assert.deepEqual(parseReport(JSON.stringify(r)).hist, s.hist);
  assert.throws(() => parseReport('{"kind":"other"}'), /không phải báo cáo/i);
  assert.deepEqual(["L10A-07", "ab", "a", "Nguyễn Văn A", "x".repeat(30)].map(validCode), [true, true, false, false, false]);
});
test("bài đọc thí điểm: 10 câu cố định, đủ 8 nhóm lỗi ban đầu (không đổi khi thêm thế giới mới: vb, rhythm, diph, voice)", () => {
  const a = pilotSentences(), b = pilotSentences();
  assert.equal(a.length, 10);
  assert.deepEqual(a.map((x) => x.d[0]), b.map((x) => x.d[0]));
  const ADDED = ["vb", "rhythm", "diph", "voice"];
  for (const c of Object.keys(CAT_NAME).filter((c) => !ADDED.includes(c))) assert.ok(a.some((x) => x.cat === c), c);
  assert.ok(!a.some((x) => ADDED.includes(x.cat)));
});

test("phiên bản thống nhất: package.json, sw.js, báo cáo thí điểm", () => {
  const v = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
  assert.match(fs.readFileSync("sw.js", "utf8"), new RegExp(`VERSION = "pq-v${v.replaceAll(".", "\\.")}"`));
  assert.match(fs.readFileSync("src/ui/pilot-ui.js", "utf8"), new RegExp(`APP_VERSION = "${v.replaceAll(".", "\\.")}"`));
});
