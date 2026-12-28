#!/usr/bin/env node
// Sinh src/data/worlds.js từ tools/meta.json (mô tả thế giới) + tools/lists.mjs (nội dung soạn tay),
// điền IPA / đáp án -s,-ed / vị trí trọng âm từ CMUdict.  Chạy:  npm run build:data
// build() cũng được test dùng để bảo đảm file sinh ra luôn khớp nguồn và nội dung hợp lệ.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { LISTS, ACCIDENTS, TWISTERS, TOPICS, USAGE } from "./lists.mjs";
import { ipaOf, stressInfo, endingOf, sentenceWords, known, arpa, homophones } from "./cmu-ipa.js";
import { FUNCTION_WORDS, tokensOf, isStrongToken } from "./function-words.mjs";

const META = JSON.parse(fs.readFileSync(new URL("./meta.json", import.meta.url), "utf8"));
export const OUT = new URL("../src/data/worlds.js", import.meta.url);
export const OUT_ARPA = new URL("../src/data/arpa.js", import.meta.url);
// Tên riêng trong câu, không cần có trong từ điển
const NAMES = new Set(["larry", "jim", "luke", "peter", "piper", "betty", "vincent"]);

export function build() {
  const problems = [];
  const CAT_KEYS = new Set(Object.keys(META.PRIORITY));
  const need = (w, where) => { const ipa = ipaOf(w); if (!ipa) problems.push(`${where}: "${w}" không có trong CMUdict`); return ipa || "//"; };
  const dup = (arr, key, where) => { const seen = new Set(); for (const x of arr) { const k = key(x); if (seen.has(k)) problems.push(`${where}: trùng "${k}"`); seen.add(k); } };
  const worlds = META.worlds.map((m) => {
    const L = LISTS[m.id];
    if (!L) { problems.push(`thiếu nội dung cho thế giới ${m.id}`); return m; }
    const w = { ...m };
    const where = (k) => `${m.id}.${k}`;
    if (L.pairs) {
      dup(L.pairs, (p) => `${p[0]}|${p[1]}`, where("pairs"));
      w.pairs = L.pairs.map(([a, b, tier]) => {
        const ia = need(a, where("pairs")), ib = need(b, where("pairs"));
        if (ia === ib) problems.push(`${where("pairs")}: "${a}" và "${b}" đọc giống hệt nhau ${ia}`);
        return [a, b, ia, ib, tier];
      });
    }
    if (L.sorts) {
      dup(L.sorts, (s) => s[0], where("sorts"));
      w.sorts = L.sorts.map(([word, kind, tier]) => {
        const ans = endingOf(word, kind);
        if (!ans) problems.push(`${where("sorts")}: không xác định được đuôi -${kind} của "${word}"`);
        return [word, ans, kind, tier];
      });
    }
    if (L.stress) {
      dup(L.stress, (s) => s[0], where("stress"));
      w.stress = L.stress.map(([word, syl, vi, tier]) => {
        const st = stressInfo(word);
        const parts = syl.split("|");
        if (!st) problems.push(`${where("stress")}: "${word}" không có trong CMUdict`);
        else if (st.syllables !== parts.length) problems.push(`${where("stress")}: "${word}" có ${st.syllables} âm tiết theo CMUdict, nhưng tách thành ${parts.length} (${syl})`);
        if (parts.join("").toLowerCase() !== word.toLowerCase()) problems.push(`${where("stress")}: tách âm tiết "${syl}" không khớp chữ "${word}"`);
        return [word, syl, st ? st.primary : 0, vi, tier];
      });
    }
    if (L.sstress) {
      // Câu "nhấn câu": từ HOA = được nhấn, phải là từ nội dung; từ thường = đọc nhẹ, phải là từ chức năng
      dup(L.sstress, (s) => s[0].toLowerCase(), where("sstress"));
      w.sstress = L.sstress.map(([raw, vi, tier]) => {
        const toks = tokensOf(raw), strong = [];
        if (toks.length < 3 || toks.length > 9) problems.push(`${where("sstress")}: "${raw}" phải có 3-9 từ`);
        toks.forEach((tk, i) => {
          const lower = tk.toLowerCase(), isStrong = isStrongToken(tk);
          if (isStrong) strong.push(i);
          if (isStrong && FUNCTION_WORDS.has(lower)) problems.push(`${where("sstress")}: "${tk}" trong "${raw}" là từ chức năng nhưng viết HOA (được nhấn)`);
          if (!isStrong && !FUNCTION_WORDS.has(lower)) problems.push(`${where("sstress")}: "${tk}" trong "${raw}" không phải từ chức năng nhưng viết thường (đọc nhẹ)`);
          if (!known(lower)) problems.push(`${where("sstress")}: "${tk}" trong "${raw}" không có trong CMUdict`);
        });
        if (!strong.length || strong.length === toks.length) problems.push(`${where("sstress")}: "${raw}" phải có cả từ nhấn và từ đọc nhẹ`);
        return [toks.map((x) => (isStrongToken(x) ? x.toLowerCase() : x)).join(" ").replace(/^./, (c) => c.toUpperCase()), strong, vi, tier];
      });
    }
    dup(L.words, (x) => x[0], where("words"));
    w.words = L.words.map(([word, vi, tier]) => [word, need(word, where("words")), vi, tier]);
    dup(L.sentences, (x) => x[0], where("sentences"));
    w.sentences = L.sentences.map(([s, vi, tier]) => {
      for (const t of sentenceWords(s)) if (!known(t) && !NAMES.has(t)) problems.push(`${where("sentences")}: "${t}" trong "${s}" không có trong CMUdict`);
      return [s, vi, tier];
    });
    return w;
  });
  // 🚑 Tai nạn phát âm: câu đúng và câu nghe nhầm khác nhau đúng một từ, hai từ đọc khác nhau
  const toks = (x) => x.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
  const accidents = ACCIDENTS.map(([cat, say, wrong, okVi, badVi, emoji], i) => {
    const a = toks(say), b = toks(wrong), where = `accidents[${i}] "${say}"`;
    if (!CAT_KEYS.has(cat)) problems.push(`${where}: nhóm lỗi "${cat}" không tồn tại`);
    const diff = a.map((t, k) => (t !== b[k] ? k : -1)).filter((k) => k >= 0);
    if (a.length !== b.length || diff.length !== 1) { problems.push(`${where}: câu nghe nhầm phải khác đúng một từ`); return null; }
    const ok = a[diff[0]], bad = b[diff[0]];
    const io = need(ok, where), ib = need(bad, where);
    if (io === ib) problems.push(`${where}: "${ok}" và "${bad}" đọc giống hệt nhau`);
    for (const t of [...a, ...b]) if (!known(t) && !NAMES.has(t)) problems.push(`${where}: "${t}" không có trong CMUdict`);
    return { id: `${cat}-${ok}-${bad}`, cat, say, wrong, okVi, badVi, emoji, pair: [ok, bad], ipa: [io, ib] };
  }).filter(Boolean);
  dup(accidents, (x) => x.id, "accidents");
  const twisters = TWISTERS.map(([text, vi, cat], i) => {
    if (!CAT_KEYS.has(cat)) problems.push(`twisters[${i}]: nhóm lỗi "${cat}" không tồn tại`);
    for (const t of sentenceWords(text)) if (!known(t) && !NAMES.has(t)) problems.push(`twisters[${i}]: "${t}" trong "${text}" không có trong CMUdict`);
    return [text, vi, cat];
  });
  dup(twisters, (x) => x[0], "twisters");
  // 💬 Câu dùng ngay: mọi từ phải có phiên âm (không cho tên riêng) để bộ chấm trên máy chấm được
  for (const [id, list] of Object.entries(TOPICS)) {
    dup(list, (x) => x[0], `topics.${id}`);
    for (const [s] of list) for (const t of sentenceWords(s)) if (!known(t)) problems.push(`topics.${id}: "${t}" trong "${s}" không có trong CMUdict`);
  }
  // 🛠️ Sửa câu sai: mỗi câu đúng có phiên âm để đọc to được chấm; câu sai phải khác câu đúng
  dup(Object.values(USAGE).flat(), (x) => x[0], "usage");
  for (const [g, list] of Object.entries(USAGE)) for (const [ok, bad, vi, why] of list) {
    if (!vi || !why || ok === bad) problems.push(`usage.${g}: "${ok}" thiếu nghĩa/lý do hoặc trùng câu sai`);
    for (const t of sentenceWords(ok)) if (!known(t)) problems.push(`usage.${g}: "${t}" trong "${ok}" không có trong CMUdict`);
  }
  const code = `// TỆP SINH TỰ ĐỘNG – đừng sửa tay. Sửa tools/lists.mjs hoặc tools/meta.json rồi chạy: npm run build:data
// IPA, đáp án đuôi -s/-ed và vị trí trọng âm lấy từ CMUdict (tools/cmu-ipa.js).
// pairs: [từ A, từ B, IPA A, IPA B, bậc] · words: [từ, IPA, nghĩa, bậc] · sentences: [câu, nghĩa, bậc]
// sorts: [từ, đáp án, "ed"|"s", bậc] · stress: [từ, "âm|tiết", vị trí trọng âm (0-based), nghĩa, bậc]

// Trọng số ưu tiên: mức ảnh hưởng tới độ dễ hiểu (tải chức năng + mức bằng chứng)
export const PRIORITY = ${JSON.stringify(META.PRIORITY)};

export const WORLDS = ${JSON.stringify(worlds, null, 1)};

// 🚑 Tai nạn phát âm: {id, cat, say, wrong, okVi, badVi, emoji, pair:[đúng, sai], ipa:[đúng, sai]}
export const ACCIDENTS = ${JSON.stringify(accidents, null, 1)};

// 🌀 Câu líu lưỡi: [câu, nghĩa, nhóm lỗi]
export const TWISTERS = ${JSON.stringify(twisters, null, 1)};

// 💬 Câu dùng ngay theo mục đích học: {mục đích: [[câu, nghĩa]]}
export const TOPICS = ${JSON.stringify(TOPICS, null, 1)};

// 🛠️ Sửa câu sai: {nhóm: [[câu đúng, câu sai, nghĩa, vì sao]]}
export const USAGE = ${JSON.stringify(USAGE, null, 1)};
`;
  // Phiên âm ARPAbet của mọi từ có trong nội dung: bộ chấm âm vị trên máy (engine/phone-score.js) cần chuỗi âm vị đích.
  const vocab = new Set();
  const addText = (s) => sentenceWords(String(s)).forEach((t) => vocab.add(t));
  for (const w of worlds) {
    for (const p of w.pairs || []) { addText(p[0]); addText(p[1]); }
    for (const k of ["words", "sentences", "sorts", "stress", "sstress"]) for (const d of w[k] || []) addText(d[0]);
  }
  for (const a of accidents) { addText(a.say); addText(a.wrong); }
  for (const tw of twisters) addText(tw[0]);
  for (const list of Object.values(TOPICS)) for (const d of list) addText(d[0]);
  for (const d of Object.values(USAGE).flat()) addText(d[0]);
  const map = {};
  for (const t of [...vocab].sort()) { const a = arpa(t); if (a) map[t] = a; }
  // Hai từ của một cặp luyện phân biệt thì không bao giờ coi là đồng âm (CMUdict có biến thể vùng gộp âm)
  const contrast = new Set([...worlds.flatMap((w) => w.pairs || []), ...accidents.map((a) => a.pair)].flatMap(([a, b]) => [`${a}|${b}`.toLowerCase(), `${b}|${a}`.toLowerCase()]));
  const homo = {};
  for (const t of Object.keys(map)) { const h = homophones(t).filter((x) => !contrast.has(`${t}|${x}`)); if (h.length) homo[t] = h.join(" "); }
  const arpaCode = `// TỆP SINH TỰ ĐỘNG – đừng sửa tay. Chạy: npm run build:data
// Phiên âm CMUdict (ARPAbet, số = trọng âm) của mọi từ trong nội dung, cho bộ chấm âm vị trên máy.
// Từ không có ở đây (tên riêng) thì câu đó chấm bằng cách khác.
export const ARPA = ${JSON.stringify(map)};
// Từ đồng âm của từng từ (cách nhau bằng dấu cách), để không trừ điểm khi trình duyệt ghi chính tả khác: missed → "mist"
export const HOMO = ${JSON.stringify(homo)};
`;
  return { code, problems, worlds, arpaCode };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { code, problems, arpaCode } = build();
  if (problems.length) { console.error("Có vấn đề trong nội dung:\n- " + problems.join("\n- ")); process.exit(1); }
  fs.writeFileSync(OUT, code);
  fs.writeFileSync(OUT_ARPA, arpaCode);
  console.log(`Đã ghi ${fileURLToPath(OUT)}`);
}
