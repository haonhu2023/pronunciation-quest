// Diễn giải kết quả Azure Pronunciation Assessment theo từng âm vị (thuần, test được bằng Node).
const VOWELS = new Set(["i", "iː", "ɪ", "u", "uː", "ʊ", "æ", "ɛ", "e", "ʌ", "ɑ", "ɑː", "ɒ", "ɔ", "ɔː", "ə", "ɝ", "ɚ", "ɜː", "ɜ", "eɪ", "aɪ", "ɔɪ", "aʊ", "oʊ", "o", "a"]);
export const isVowel = (p) => VOWELS.has(p) || /^[aeiouæɑɒɔəɛɪʊʌɝɚɜ]/.test(p);
import { t, tx } from "../i18n/index.js";
const R = (p) => (p === "ɹ" ? "r" : p);
// Mẹo theo âm vị đích
export const TIPS = tx({
  "θ": "Đặt lưỡi giữa hai răng và thổi hơi, không rung.", "ð": "Lưỡi giữa hai răng, rung cổ họng.",
  "ʃ": "Chu môi ra trước, lưỡi lùi lại, hơi êm như 'suỵt'.", "ʒ": "Như /ʃ/ nhưng rung cổ họng.",
  "tʃ": "Bật hơi t + ʃ liền nhau.", "dʒ": "Như /tʃ/ nhưng rung cổ họng.",
  "s": "Môi bẹt, hơi sắc, không rung.", "z": "Như /s/ nhưng rung cổ họng (đặt tay lên cổ).",
  "l": "Đầu lưỡi chạm chân răng trên, hơi thoát hai bên.", "r": "Cuộn lưỡi lên, không chạm vòm miệng, môi hơi tròn.",
  "n": "Đầu lưỡi chạm chân răng trên, hơi đi qua mũi.", "v": "Răng trên chạm môi dưới, có rung.",
  "w": "Chu tròn môi, không chạm răng.", "f": "Răng trên chạm môi dưới, thổi hơi.",
  "i": "Kéo dài, căng môi như cười.", "iː": "Kéo dài, căng môi như cười.", "ɪ": "Ngắn, thả lỏng.",
  "u": "Kéo dài, chu môi tròn.", "uː": "Kéo dài, chu môi tròn.", "ʊ": "Ngắn, môi thả lỏng.",
  "æ": "Há miệng rộng, kéo khóe môi ngang.", "ɛ": "Há miệng vừa.", "e": "Há miệng vừa.", "ʌ": "Ngắn, miệng mở nhẹ như 'ă'.",
  "t": "Bật nhẹ hơi ở cuối, đừng nuốt.", "d": "Giữ và bật nhẹ /d/.", "k": "Bật nhẹ /k/ ở cuối.", "p": "Bật môi nhẹ ở cuối."
});
const ph = (p) => `/${p}/`;
// Cặp hữu thanh → vô thanh, để nhận ra lỗi ở âm CUỐI từ (bag /bæɡ/ đọc thành /bæk/)
const DEVOICE = { b: "p", d: "t", "ɡ": "k", g: "k", v: "f", z: "s", "dʒ": "tʃ", "ʒ": "ʃ" };

// Trả về {score, sub:{acc,flu,comp,pros,pron}, words:[{w,acc,type,phs:[{p,acc,got}]}], errs:[{key,msg,word}], phStats:[[p,acc]]}
export function interpret(json, isSent) {
  const nb = (json.NBest || [])[0];
  if (!nb) return null;
  const A = nb.PronunciationAssessment || {};
  const sub = { acc: A.AccuracyScore, flu: A.FluencyScore, comp: A.CompletenessScore, pros: A.ProsodyScore, pron: A.PronScore };
  const words = [], errs = [], phStats = [];
  const byKey = new Map(); // gộp cùng một lỗi ở nhiều từ: "think, the"
  const add = (e) => {
    const o = byKey.get(e.key);
    if (!o) { byKey.set(e.key, e); errs.push(e); } else if (e.word && !o.word.split(", ").includes(e.word)) o.word += ", " + e.word;
  };
  for (const w of nb.Words || []) {
    const wa = w.PronunciationAssessment || {};
    const type = wa.ErrorType || "None";
    if (type === "Insertion") continue; // từ thừa người đọc thêm vào
    const phsRaw = w.Phonemes || [];
    const phs = phsRaw.map((x, k) => {
      const pa = x.PronunciationAssessment || {};
      const exp = R(x.Phoneme);
      const cand = (pa.NBestPhonemes || []).map((c) => ({ p: R(c.Phoneme), s: c.Score }));
      const top = cand[0];
      const got = top && top.p !== exp ? top.p : null;
      return { p: exp, acc: Math.round(pa.AccuracyScore ?? 0), got, last: k === phsRaw.length - 1 };
    });
    words.push({ w: w.Word, acc: Math.round(wa.AccuracyScore ?? 0), type, phs });
    if (type === "Omission") { add({ key: "Bỏ sót từ", msg: t("Bạn bỏ sót từ “{w}”.", { w: w.Word }), word: w.Word }); continue; }
    for (const x of phs) {
      phStats.push([x.p, x.acc]);
      if (x.acc >= 60) continue;
      const tip = TIPS[x.p] ? " " + TIPS[x.p] : "";
      if (x.got && x.last && DEVOICE[x.p] === x.got)
        add({ key: "Âm cuối hữu thanh → vô thanh", msg: t("{p} cuối từ nghe giống {g} (điểm {n}). Âm cuối hữu thanh vẫn rung nhẹ cổ họng, nguyên âm phía trước dài hơn.", { p: ph(x.p), g: ph(x.got), n: x.acc }), word: w.Word });
      else if (x.got && x.last && DEVOICE[x.got] === x.p)
        add({ key: "Âm cuối vô thanh → hữu thanh", msg: t("{p} cuối từ nghe giống {g} (điểm {n}). Âm cuối vô thanh không rung, nguyên âm phía trước ngắn, gọn.", { p: ph(x.p), g: ph(x.got), n: x.acc }), word: w.Word });
      else if (x.got) add({ key: `${ph(x.p)} → ${ph(x.got)}`, msg: t("{p} nghe giống {g} (điểm {n}).", { p: ph(x.p), g: ph(x.got), n: x.acc }) + tip, word: w.Word });
      else if (x.last && !isVowel(x.p)) add({ key: `Bỏ âm cuối ${ph(x.p)}`, msg: t("Âm cuối {p} bị nuốt hoặc quá yếu (điểm {n}).", { p: ph(x.p), n: x.acc }) + tip, word: w.Word });
      else add({ key: `${ph(x.p)} chưa chuẩn`, msg: t("{p} chưa chuẩn (điểm {n}).", { p: ph(x.p), n: x.acc }) + tip, word: w.Word });
    }
  }
  if (isSent && json.NBest[0].Words?.some((w) => (w.PronunciationAssessment?.Feedback?.Prosody?.Intonation?.ErrorTypes || []).includes("Monotone")))
    add({ key: "Đọc đều đều", msg: t("Câu đọc đều đều, thiếu lên xuống giọng. Nhấn mạnh từ quan trọng, đừng đọc đều từng tiếng."), word: "" });
  // Azure (chấm ngữ điệu) báo ngừng hơi ở chỗ không nên ngừng: thường là đọc rời từng từ thay vì cả cụm nghĩa
  if (isSent) for (const w of nb.Words || []) {
    if ((w.PronunciationAssessment?.Feedback?.Prosody?.Break?.ErrorTypes || []).includes("UnexpectedBreak"))
      add({ key: "Ngắt hơi sai chỗ", msg: t("Bạn ngừng hơi giữa câu ở chỗ “{w}”. Đọc liền các từ trong cùng một cụm nghĩa.", { w: w.Word }), word: w.Word });
  }
  const score = Math.round(isSent ? (sub.pron ?? sub.acc ?? 0) : (sub.acc ?? 0));
  return { score, sub, words, errs: errs.slice(0, 4), phStats };
}

