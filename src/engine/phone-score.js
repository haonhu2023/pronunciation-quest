// 🧠 Chấm từng âm vị ngay trên máy (thuần, test được bằng Node; phần chạy mô hình nằm ở ui/local-model.js).
//
// Mô hình nhận dạng âm vị (wav2vec2 + CTC) cho mỗi khung 20 ms một phân bố xác suất trên các âm. Với mỗi âm đích,
// ta so khả năng (log-likelihood CTC) của CẢ CHUỖI ĐÚNG với chuỗi khi âm đó bị THAY bằng âm khác hoặc bị BỎ
// ("GOP" kiểu thay thế). Nếu chuỗi đúng là giải thích tốt nhất cho tiếng đã nghe → âm đó ổn (gop = 0); nếu một âm khác
// giải thích tốt hơn hẳn → gop âm, và biết luôn người học đã đọc thành âm gì.
//
// Ngưỡng (THRESH) riêng cho từng âm và từng kiểu lỗi, chỉnh trên SpeechOcean762 (phần train: người học đọc tiếng Anh,
// giáo viên chấm từng âm): mỗi kiểu lỗi chỉ báo ~1% số lần đọc mà giáo viên cho là tốt. THAY THẾ và BỎ ÂM tách riêng vì
// mô hình phát mỗi phụ âm trong 1 khung: thay thế (θ→s) chỉ lệch ~4 đơn vị, còn bỏ âm lệch nhiều hơn hẳn. Kẹp trong
// [-5, -1.5], thay thế phụ âm trong [-3.5, -1.5] (giáo viên bộ đó bỏ qua nhiều lỗi /θ/→/s/ nên ngưỡng học được quá dễ dãi).
// Số đo kiểm trên phần test và trên giọng bản xứ: xem README (mục chấm trên máy).

import { ARPA } from "../data/arpa.js";

// Các token (ký hiệu espeak) của mô hình được dùng, theo đúng thứ tự cột mà ui/local-model.js cắt ra; [0] = blank CTC.
export const TOKENS = ["<pad>", "p", "b", "t", "d", "k", "ɡ", "f", "v", "θ", "ð", "s", "z", "ʃ", "ʒ", "tʃ", "dʒ", "h", "m", "n", "ŋ",
  "l", "ɹ", "w", "j", "ɾ", "ʔ", "ɫ", "n̩", "l̩", "əl", "iː", "ɪ", "i", "ɛ", "e", "æ", "a", "ʌ", "ɐ", "ə", "ᵻ", "ɑː", "ɑ", "ɒ", "ɔː",
  "ɔ", "o", "oʊ", "əʊ", "ʊ", "u", "uː", "ʉ", "ɜː", "ɜ", "ɚ", "eɪ", "aɪ", "ɔɪ", "aʊ", "ɪɹ", "ɛɹ", "ʊɹ", "ɑːɹ", "ɔːɹ", "oːɹ",
  "aɪɚ", "aɪə", "iə", "eə", "ʊə"];

// Âm vị (ARPAbet, bỏ số trọng âm) → các token mô hình có thể phát ra cho âm đó.
export const CLASSES = {
  AA: ["ɑː", "ɑ", "ɒ"], AE: ["æ", "a"], AH: ["ʌ", "ə", "ɐ"], AO: ["ɔː", "ɔ", "ɒ"],
  AW: ["aʊ"], AY: ["aɪ", "aɪə"], EH: ["ɛ", "e", "eə"], ER: ["ɜː", "ɜ", "ɚ"], EY: ["eɪ", "e"],
  IH: ["ɪ", "ᵻ", "i"], IY: ["iː", "i", "iə"], OW: ["oʊ", "əʊ", "o"], OY: ["ɔɪ"], UH: ["ʊ", "ʊə"],
  UW: ["uː", "u", "ʉ"],
  B: ["b"], CH: ["tʃ"], D: ["d", "ɾ"], DH: ["ð"], F: ["f"], G: ["ɡ"], HH: ["h"], JH: ["dʒ"], K: ["k"],
  L: ["l", "ɫ", "əl", "l̩"], M: ["m"], N: ["n", "n̩"], NG: ["ŋ"], P: ["p"],
  R: ["ɹ", "ɚ"], S: ["s"], SH: ["ʃ"], T: ["t", "ɾ", "ʔ"],
  TH: ["θ"], V: ["v"], W: ["w"], Y: ["j"], Z: ["z"], ZH: ["ʒ"]
};
// Nguyên âm + R mà mô hình hay phát thành MỘT ký hiệu (four → "f ɔːɹ").
export const MERGED = { AA: ["ɑːɹ"], AO: ["ɔːɹ", "oːɹ"], EH: ["ɛɹ"], IH: ["ɪɹ"], IY: ["ɪɹ", "iə"], UH: ["ʊɹ"], AY: ["aɪɚ"], ER: ["ɚ"], AH: ["ɚ"] };
const ALL_MERGED = [...new Set(Object.values(MERGED).flat())];
export const VOWELS = ["AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"];
export const CONS = Object.keys(CLASSES).filter((p) => !VOWELS.includes(p));
export const THRESH = {
  sub: { AA: -4.4, AE: -2.96, AH: -5, AO: -3.16, AW: -3.96, AY: -5, B: -3.5, CH: -3.5, D: -3.5, DH: -3.5, EH: -4.68, ER: -4.3, EY: -3.55, F: -3.5, G: -3.5, HH: -1.85, IH: -3.4, IY: -3.79, JH: -3.5, K: -2.36, L: -3.5, M: -3.5, N: -3.5, NG: -3.5, OW: -3.58, OY: -5, P: -1.5, R: -3.5, S: -3.5, SH: -3.5, T: -3.5, TH: -3.5, UH: -5, UW: -2.91, V: -3.5, W: -3.5, Y: -3.5, Z: -3.5, ZH: -3.5 },
  del: { AA: -1.5, AE: -1.5, AH: -1.5, AO: -5, AW: -1.5, AY: -2.03, B: -1.5, CH: -3.44, D: -4.81, DH: -5, EH: -1.5, ER: -2.28, EY: -1.5, F: -4.44, G: -1.5, HH: -1.5, IH: -1.61, IY: -3.61, JH: -1.5, K: -2.86, L: -5, M: -3.88, N: -5, NG: -5, OW: -4.51, OY: -4.51, P: -1.5, R: -5, S: -4.92, SH: -1.5, T: -5, TH: -4.12, UH: -5, UW: -1.73, V: -4.41, W: -4.28, Y: -5, Z: -3.57, ZH: -4.51 }
};
// IPA hiển thị (giống Azure en-US để engine/azure-interpret.js dùng lại được: mẹo, lỗi âm cuối hữu/vô thanh…)
const IPA = { AA: "ɑ", AE: "æ", AO: "ɔ", AW: "aʊ", AY: "aɪ", EH: "ɛ", EY: "eɪ", IH: "ɪ", IY: "i", OW: "oʊ", OY: "ɔɪ", UH: "ʊ", UW: "u",
  B: "b", CH: "tʃ", D: "d", DH: "ð", F: "f", G: "ɡ", HH: "h", JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ", P: "p", R: "ɹ",
  S: "s", SH: "ʃ", T: "t", TH: "θ", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ" };
export const ipaOf = (p, stress = 1) => (p === "AH" ? (stress === 0 ? "ə" : "ʌ") : p === "ER" ? (stress === 0 ? "ɚ" : "ɝ") : IPA[p]);
const FUNC = new Set(("a an the to of in on at for and or but is are was were be been am do does did has have had can could will would " +
  "shall should may might must i you he she it we they me him her us them my your his its our their this that these those from with as " +
  "by not so if than then there here what who").split(" "));

const NEG = -1e30;
const lse = (a, b) => (a === NEG ? b : b === NEG ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b)));

// Câu/từ → [{ text, phones: ["TH","IH1","NG","K"] }], hoặc null nếu có từ không có phiên âm (tên riêng…).
export const tokenize = (s) => String(s).toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, " ").split(/\s+/)
  .map((w) => w.replace(/^'+|'+$/g, "")).filter(Boolean);
export function targetWords(text, dict = ARPA) {
  const out = [];
  for (const w of tokenize(text)) { const a = dict[w]; if (!a) return null; out.push({ text: w, phones: a.split(" ") }); }
  return out.length ? out : null;
}

// Khóa phát xạ: "AO" = nguyên âm trơn · "AO~" = chỉ ký hiệu gộp (ɔːɹ) · "AO'" = trơn hoặc gộp · "R'" = R hoặc mọi ký hiệu gộp.
const tokensOfKey = (key) => {
  const m = /^([A-Z]+)([~']?)$/.exec(key), p = m[1];
  if (p === "R" && m[2] === "'") return [...CLASSES.R, ...ALL_MERGED];
  if (m[2] === "~") return MERGED[p] || [];
  if (m[2] === "'") return [...CLASSES[p], ...(MERGED[p] || [])];
  return CLASSES[p] || [];
};
// lp: Float32Array T×V log-xác suất trên TOKENS (cột 0 = blank). Trả về bộ phát xạ theo "đơn vị" (khóa "AO" hay "AO+R"),
// tính khi cần và nhớ lại.
export function emitter(lp, T, tokens = TOKENS) {
  const V = tokens.length, idx = new Map(tokens.map((t, i) => [t, i])), cache = new Map();
  const blank = new Float64Array(T); for (let t = 0; t < T; t++) blank[t] = lp[t * V];
  return { T, blank, get(key) {
    let e = cache.get(key);
    if (e) return e;
    const cols = [...new Set(tokensOfKey(key))].map((t) => idx.get(t)).filter((i) => i !== undefined);
    e = new Float64Array(T);
    for (let t = 0; t < T; t++) { let s = NEG; for (const j of cols) s = lse(s, lp[t * V + j]); e[t] = s; }
    cache.set(key, e);
    return e;
  } };
}

// Log-likelihood CTC của chuỗi đơn vị.
export function ctcLL(E, seq) {
  const T = E.T, L = seq.length, S = 2 * L + 1, bl = E.blank, em = seq.map((k) => E.get(k));
  if (!L) { let s = 0; for (let t = 0; t < T; t++) s += bl[t]; return s; }
  let a = new Float64Array(S).fill(NEG), n = new Float64Array(S);
  a[0] = bl[0]; a[1] = em[0][0];
  for (let t = 1; t < T; t++) {
    for (let s = 0; s < S; s++) {
      let v = a[s];
      if (s > 0) v = lse(v, a[s - 1]);
      if (s > 1 && s % 2 === 1 && seq[(s - 1) >> 1] !== seq[(s - 3) >> 1]) v = lse(v, a[s - 2]);
      n[s] = v === NEG ? NEG : v + (s % 2 === 0 ? bl[t] : em[(s - 1) >> 1][t]);
    }
    [a, n] = [n, a];
  }
  return lse(a[S - 1], a[S - 2]);
}

// Từ đích → đơn vị chấm. Nguyên âm + R gộp thành một đơn vị (mô hình hay phát "ɔːɹ" một ký hiệu cho cả hai).
// Nguyên âm không nhấn và từ chức năng được phép đọc nhẹ thành /ə/, /ɪ/ (đọc tự nhiên, không phải lỗi).
export function buildUnits(words) {
  const units = [];
  words.forEach((w, wi) => {
    const fw = FUNC.has(String(w.text).toLowerCase());
    const ph = w.phones.map((p) => ({ p: p.replace(/[0-9]/g, ""), st: /[0-9]/.test(p) ? +p.replace(/\D/g, "") : null }));
    for (let i = 0; i < ph.length; i++) {
      const { p, st } = ph[i];
      const weak = VOWELS.includes(p) && (st === 0 || fw);
      if (VOWELS.includes(p) && ph[i + 1] && ph[i + 1].p === "R") {
        // Đọc đúng = "nguyên âm rồi R" hoặc một ký hiệu gộp; chỉ có nguyên âm trơn = bỏ R.
        const withR = (v) => [[v + "'", "R'"], ...(MERGED[v] ? [[v + "~"]] : [])];
        const alts = [];
        for (const v of VOWELS) if (v !== p) alts.push({ vars: withR(v), blame: 0, heard: v, ok: weak && ["AH", "IH", "ER"].includes(v) });
        alts.push({ vars: [[p]], blame: 1, heard: "-", ok: false });
        alts.push({ vars: [[]], blame: 1, heard: "-", ok: false });
        units.push({ vars: withR(p), phones: [p, "R"], stress: [st, null], word: wi, alts });
        i++; continue;
      }
      const alts = [];
      if (VOWELS.includes(p)) {
        for (const v of VOWELS) if (v !== p) alts.push({ vars: [[v]], blame: 0, heard: v, ok: (weak && ["AH", "IH"].includes(v)) || (p === "ER" && v === "AH" && weak) });
        alts.push({ vars: [[]], blame: 0, heard: "-", ok: weak && (p === "AH" || p === "IH" || fw) });
      } else {
        for (const c of CONS) if (c !== p) alts.push({ vars: [[c]], blame: 0, heard: c, ok: false });
        alts.push({ vars: [[]], blame: 0, heard: "-", ok: fw && p === "HH" });
      }
      units.push({ vars: [[p]], phones: [p], stress: [st], word: wi, alts });
    }
  });
  return units;
}

// Mỗi âm vị đích: { phone, stress, word, gop (≤ 0), heard (âm nghe được, "-" = bị bỏ, = phone nếu ổn) }.
export function scoreUnits(E, units) {
  // Đơn vị có nhiều cách đọc đúng (nguyên âm + R): chọn cách khớp nhất một lần, rồi giữ cố định khi xét các đơn vị khác.
  const pick = units.map(() => 0);
  const flat = (i, v) => units.flatMap((u, k) => (k === i ? v : u.vars[pick[k]]));
  units.forEach((u, i) => { if (u.vars.length > 1) { const s = u.vars.map((v) => ctcLL(E, flat(i, v))); pick[i] = s.indexOf(Math.max(...s)); } });
  const LLof = (i, vars) => vars.reduce((m, v) => lse(m, ctcLL(E, flat(i, v))), NEG);
  const out = [];
  units.forEach((u, i) => {
    const LL = LLof(i, u.vars);
    let ok = LL, bad = NEG, badAlt = null;
    for (const a of u.alts) {
      const v = LLof(i, a.vars);
      if (a.ok) ok = Math.max(ok, v); else if (v > bad) { bad = v; badAlt = a; }
    }
    const gop = Math.min(0, ok - bad);
    u.phones.forEach((p, k) => {
      const mine = !badAlt || u.phones.length === 1 || badAlt.blame === k;
      out.push({ phone: p, stress: u.stress[k], word: u.word, gop: mine ? gop : 0, heard: gop < 0 && badAlt && mine ? badAlt.heard : p });
    });
  });
  return out;
}

// Ngưỡng áp cho một kết quả: theo kiểu lỗi máy đoán (bỏ âm hay thay âm).
export const thresholdOf = (s) => THRESH[s.heard === "-" ? "del" : "sub"][s.phone] ?? -5;
export const isFlagged = (s) => s.gop < thresholdOf(s);
// gop → điểm 0–100: 100 khi đúng, đúng ngưỡng → 59 (dưới 60 là azure-interpret coi là lỗi).
export const phoneScore = (s) => Math.max(0, Math.min(100, Math.round(100 * Math.exp((s.gop * Math.log(100 / 59)) / -thresholdOf(s)))));

// Kết quả → JSON cùng dạng Azure Pronunciation Assessment (NBest[0].Words[].Phonemes[]) để dùng lại interpret().
// Chỉ ghi "nghe thành âm gì" (NBestPhonemes) khi âm đó bị báo lỗi, để không đoán bừa.
// Điểm từ là trung bình các âm, nhưng một âm sai rõ mà các âm khác đúng (think → "sink") thì trung bình vẫn ~85: người chơi
// được tính là đạt dù máy vừa chỉ ra lỗi. Vì vậy từ có lỗi QUEN THUỘC (cặp âm người học hay nhầm, hoặc nuốt phụ âm cuối) tối đa
// FLAGGED_MAX (dưới mức đạt 75, được đọc lại). Lỗi lạ (cloud: K → P) đa phần là máy nghe nhầm: vẫn hiện gợi ý, không chặn điểm.
// Số đo cho lựa chọn này: README, mục chấm trên máy.
const CONFUSED = { TH: "T S F D", DH: "D Z T", SH: "S", S: "SH Z", CH: "SH T", JH: "CH Z", Z: "S", R: "L", L: "R N", N: "L", V: "W B F", W: "V",
  F: "P", P: "F B", B: "P", D: "T", G: "K", ZH: "SH" };
const typical = (s, last) => isFlagged(s) && (s.heard === "-" ? last && CONS.includes(s.phone) : (CONFUSED[s.phone] || "").split(" ").includes(s.heard));
export const FLAGGED_MAX = 70, GONE_RATIO = 0.75; // từ mất ≥ 75% số âm: coi là bỏ sót cả từ
export function toAssessment(words, scored) {
  const W = words.map((w, wi) => {
    const ps = scored.filter((s) => s.word === wi);
    const Phonemes = ps.map((s) => {
      const acc = phoneScore(s), flagged = isFlagged(s);
      const pa = { AccuracyScore: acc };
      if (flagged && s.heard !== "-" && s.heard !== s.phone) pa.NBestPhonemes = [{ Phoneme: ipaOf(s.heard), Score: 100 - acc }, { Phoneme: ipaOf(s.phone, s.stress), Score: acc }];
      return { Phoneme: ipaOf(s.phone, s.stress), PronunciationAssessment: pa };
    });
    const gone = ps.length > 0 && ps.filter((s) => s.heard === "-" && isFlagged(s)).length >= ps.length * GONE_RATIO;
    const mean = ps.length ? Math.round(Phonemes.reduce((a, p) => a + p.PronunciationAssessment.AccuracyScore, 0) / ps.length) : 0;
    const acc = gone ? 0 : ps.some((s, k) => typical(s, k === ps.length - 1)) ? Math.min(FLAGGED_MAX, mean) : mean;
    return { Word: w.text, PronunciationAssessment: { AccuracyScore: acc, ErrorType: gone ? "Omission" : "None" }, Phonemes };
  });
  const acc = W.length ? Math.round(W.reduce((a, w) => a + w.PronunciationAssessment.AccuracyScore, 0) / W.length) : 0;
  return { RecognitionStatus: "Success", NBest: [{ PronunciationAssessment: { AccuracyScore: acc, PronScore: acc }, Words: W }] };
}

// Log-softmax lại trên các cột đã chọn (logits thô của mô hình: T × Vfull; cols: chỉ số cột của TOKENS).
export function selectLogProbs(logits, T, Vfull, cols) {
  const V = cols.length, out = new Float32Array(T * V);
  for (let t = 0; t < T; t++) {
    let m = -Infinity;
    for (let j = 0; j < V; j++) m = Math.max(m, logits[t * Vfull + cols[j]]);
    let s = 0;
    for (let j = 0; j < V; j++) s += Math.exp(logits[t * Vfull + cols[j]] - m);
    const z = m + Math.log(s);
    for (let j = 0; j < V; j++) out[t * V + j] = logits[t * Vfull + cols[j]] - z;
  }
  return out;
}
// Có nghe thấy tiếng nói không: số khung mà âm (không phải blank) thắng.
export function speechFrames(lp, T, V = TOKENS.length) {
  let n = 0;
  for (let t = 0; t < T; t++) { let best = 0; for (let j = 1; j < V; j++) if (lp[t * V + j] > lp[t * V + best]) best = j; if (best) n++; }
  return n;
}
// Toàn bộ: log-prob (đã chọn cột) + câu đích → JSON dạng Azure, hoặc null nếu không chấm được câu này / không có tiếng nói.
export function assessLogProbs(lp, T, text) {
  const words = targetWords(text);
  if (!words || speechFrames(lp, T) < 2) return null;
  const E = emitter(lp, T);
  return toAssessment(words, scoreUnits(E, buildUnits(words)));
}
