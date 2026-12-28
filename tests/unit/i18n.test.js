// Đa ngôn ngữ: từ điển tiếng Anh phủ đủ mọi câu, chỗ trống {x} khớp, nội dung chạy đúng ở tiếng Anh + hồ sơ quốc tế.
import { test } from "node:test";
import assert from "node:assert/strict";
import { TOPICS, USAGE } from "../../src/data/worlds.js";
import * as i18n from "../../src/i18n/index.js";
await i18n.loadLang("en");
import EN from "../../src/i18n/en.js";
import { collectKeys } from "../../tools/i18n-keys.mjs";

test("từ điển tiếng Anh có đủ mọi câu cần dịch", async () => {
  const keys = await collectKeys("en");
  const miss = [...keys].filter((k) => !(k in EN));
  assert.deepEqual(miss, [], `Thiếu ${miss.length} câu: chạy node tools/i18n-keys.mjs en`);
});

// Chữ trong t("…") không có dấu thì bị coi là không cần dịch: chỉ được là chữ tiếng Anh/kỹ thuật đã biết,
// còn chữ tiếng Việt không dấu phải nằm trong VI_PLAIN (lỗi cũ: giao diện tiếng Anh hiện "🔊 Nghe", "Tham gia").
test("không có chữ tiếng Việt không dấu bị lọt khỏi bản dịch", async () => {
  const { readFileSync, readdirSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".js") ? [p] : []; });
  const ENGLISH_OK = new Set(["Boss", "Key Azure Speech", "URL token server", "thach-dau-liu-luoi.png", "tuan-nay-cua-minh.png"]);
  const plain = new Set();
  for (const p of walk("src")) for (const m of readFileSync(p, "utf8").matchAll(/\b(?:t|tr)\(\s*"((?:[^"\\]|\\.)*)"/g)) if (!i18n.hasVi(m[1])) plain.add(m[1]);
  assert.deepEqual([...plain].filter((s) => !ENGLISH_OK.has(s)), [], "chữ tiếng Việt không dấu: thêm vào VI_PLAIN (src/i18n/index.js) và en.js");
  for (const w of i18n.VI_PLAIN) assert.ok(w in EN, w);
});

test("từ điển không còn câu thừa (câu đã bị xóa/sửa trong code)", async () => {
  const all = await collectKeys("xx"); // ngôn ngữ không có từ điển: gom đủ mọi câu
  const stale = Object.keys(EN).filter((k) => !all.has(k));
  assert.deepEqual(stale, []);
});

test("mỗi bản dịch giữ đúng chỗ trống {x} và thẻ HTML, không còn chữ tiếng Việt", () => {
  const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  const tags = (s) => (s.match(/<\/?\w+/g) || []).sort().join();
  for (const [vi, en] of Object.entries(EN)) {
    assert.equal(ph(en), ph(vi), `chỗ trống: ${vi}`);
    assert.equal(tags(en), tags(vi), `thẻ HTML: ${vi}`);
    assert.ok(en.trim(), `rỗng: ${vi}`);
    assert.ok(!i18n.hasVi(en), `còn tiếng Việt: ${en}`);
  }
});

test("t(): tiếng Việt giữ nguyên, tiếng Anh tra từ điển, điền chỗ trống", () => {
  i18n.setLang("vi");
  assert.equal(i18n.t("{n} thẻ", { n: 3 }), "3 thẻ");
  i18n.setLang("en");
  assert.equal(i18n.t("{n} thẻ", { n: 3 }), "3 cards");
  assert.equal(i18n.t("TH → T"), "TH → T"); // không có chữ Việt: giữ nguyên
  assert.equal(i18n.gloss("Tôi mê cơm."), ""); // tiếng Anh không hiện nghĩa dịch
  assert.deepEqual(i18n.tx({ a: ["Ôn hôm nay", 1], icon: "🦖" }, ["icon"]), { a: ["Daily review", 1], icon: "🦖" });
});

test("tiếng Anh + hồ sơ quốc tế: thế giới, ưu tiên, Mo, boss, lỗi đều bằng tiếng Anh", async () => {
  i18n.setLang("en", "intl");
  const q = "?en-intl";
  const { WORLDS } = await import("../../src/data/worlds.js" + q);
  const { PRIORITY, PROFILE, localizeWorlds } = await import("../../src/data/profiles.js" + q);
  const { SCORE_LINES, ERROR_LINES, GREETINGS, greetStreak } = await import("../../src/data/humor.js" + q);
  const { BOSSES, bossLine } = await import("../../src/engine/modes.js" + q);
  const { analyze, errName } = await import("../../src/engine/analyze.js" + q);
  const { CAT_NAME } = await import("../../src/engine/game.js" + q);
  // Ưu tiên theo Lingua Franca Core: TH thấp nhất, đủ 12 nhóm
  assert.equal(Object.keys(PRIORITY).length, 12);
  assert.equal(Math.min(...Object.values(PRIORITY)), PRIORITY.th);
  assert.equal(PROFILE.name, "Người học quốc tế (mọi tiếng mẹ đẻ)");
  const all = [];
  localizeWorlds(WORLDS);
  for (const w of WORLDS) all.push(w.title, w.tip, w.evidence, w.level, w.sounds);
  for (const p of ["hien", "khia"]) {
    for (const k in SCORE_LINES[p]) all.push(...SCORE_LINES[p][k]);
    for (const k in ERROR_LINES[p]) all.push(...ERROR_LINES[p][k]);
    all.push(GREETINGS[p].new, GREETINGS[p].plain, greetStreak(p, 4));
  }
  for (const c in BOSSES) all.push(BOSSES[c].name, BOSSES[c].taunt, bossLine(c, { hp: 50 }), bossLine(c, { result: "win" }));
  all.push(...Object.values(CAT_NAME), analyze("seat", "see").msg, analyze("think", "tink").msg, errName("Bỏ âm cuối /t/"), errName("/θ/ chưa chuẩn"));
  for (const s of all) { assert.ok(s && !i18n.hasVi(s), `chưa dịch: ${s}`); }
  // Câu đùa tiếng Anh cũng không tục, không chê người học
  for (const s of all) assert.doesNotMatch(s, /\b(fuck|shit|damn|hell|crap|stupid|idiot|dumb|ugly|loser)\b/i, s);
  assert.equal(WORLDS[0].title, "Swallowed final sounds");
  assert.match(WORLDS.find((w) => w.cat === "th").evidence, /Lingua Franca Core/);
  assert.equal(errName("Bỏ âm cuối /t/"), "Dropped final /t/");
  assert.match(analyze("think", "tink").msg, /^TH → T error: heard as “tink”/);
});

// Tây Ban Nha, Bồ Đào Nha, Indonesia: dịch máy (chưa có người bản ngữ duyệt) nhưng phải phủ đủ và đúng khuôn.
// Chữ á é í ó ú ã â ê ô à cũng có trong tiếng Việt, nên chỉ coi là "còn tiếng Việt" khi gặp chữ riêng của tiếng Việt.
const VI_ONLY = /[ăđơưạảẹẻẽịỉĩọỏụủũỳỷỹỵắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựìòù]/i;
const glosses = new Set([...Object.values(TOPICS).flat().map((d) => d[1]), ...Object.values(USAGE).flat().map((d) => d[2])]); // nghĩa câu dùng ngay: tiếng Anh không cần
for (const L of ["es", "pt", "id"]) {
  test(`từ điển ${L} đủ câu, giữ chỗ trống/thẻ HTML, không còn tiếng Việt, không thừa`, async () => {
    const D = (await import(`../../src/i18n/${L}.js`)).default;
    const keys = await collectKeys(L);
    assert.deepEqual([...keys].filter((k) => !(k in D)), [], `chạy node tools/i18n-keys.mjs ${L}`);
    assert.deepEqual(Object.keys(D).filter((k) => !(k in EN) && !glosses.has(k)), [], "khóa không có trong en.js");
    const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
    const tags = (s) => (s.match(/<\/?\w+/g) || []).sort().join();
    for (const [vi, s] of Object.entries(D)) {
      assert.ok(typeof s === "string" && s.trim(), `rỗng: ${vi}`);
      assert.equal(ph(s), ph(vi), `chỗ trống: ${vi}`);
      assert.equal(tags(s), tags(vi), `thẻ HTML: ${vi}`);
      assert.doesNotMatch(s, VI_ONLY, `còn tiếng Việt: ${s}`);
    }
  });
}

test("chọn ngôn ngữ theo máy và nạp từ điển theo yêu cầu", async () => {
  assert.equal(i18n.langFromNav("es-MX"), "es");
  assert.equal(i18n.langFromNav("pt-BR"), "pt");
  assert.equal(i18n.langFromNav("in-ID"), "id");
  assert.equal(i18n.langFromNav("vi"), "vi");
  assert.equal(i18n.langFromNav("fr-FR"), "en");
  await i18n.loadLang("es");
  i18n.setLang("es", "intl");
  assert.equal(i18n.t("{n} thẻ", { n: 3 }), (await import("../../src/i18n/es.js")).default["{n} thẻ"].replace("{n}", 3));
  i18n.setLang("pt"); // chưa nạp pt: dùng tiếng Anh thay vì để tiếng Việt
  assert.equal(i18n.t("{n} thẻ", { n: 3 }), "3 cards");
  i18n.setLang("vi");
});

test("số câu kiểm tra đầu vào trong hướng dẫn khớp với bài thật", async () => {
  const fs = await import("node:fs"), { REAL } = await import("../../src/engine/game.js"), n = REAL.length * 2;
  assert.match(fs.readFileSync("guide.html", "utf8"), new RegExp(`\\(${n} câu, khoảng`));
  assert.match(fs.readFileSync("guide-en.html", "utf8"), new RegExp(`\\(${n} questions, about`));
  assert.ok(!/body: "\d+ câu ngắn/.test(fs.readFileSync("src/ui/onboarding.js", "utf8")), "số câu phải tính từ REAL, không gõ tay");
});
