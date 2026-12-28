// Chấm điểm từ/câu dựa trên các phương án máy nghe được.
import { norm, lev } from "./util.js";
import { analyze } from "./analyze.js";
import { HOMO } from "../data/arpa.js";

// Cùng cách đọc: giống chữ hoặc là từ đồng âm (đọc đúng "missed" mà máy ghi "mist" vẫn là đúng). t, h đã norm()
const homo = new Map(Object.entries(HOMO).map(([w, l]) => [w, new Set(l.split(" "))]));
const homoOf = (a, b) => !!(homo.get(a) && homo.get(a).has(b));
export const sameSound = (t, h) => t === h || homoOf(t, h) || homoOf(h, t);

export function scoreWord(target, alts) {
  const t = norm(target);
  if (!alts.length) return { score: 0, heard: "" };
  if (norm(alts[0]) === t) return { score: 100, heard: alts[0] };
  if (norm(alts[0]).replace(/ /g, "") === t || sameSound(t, norm(alts[0]))) return { score: 100, heard: target }; // hiện đúng chữ của bài, khỏi gây hiểu lầm
  if (alts.some((a) => sameSound(t, norm(a)))) return { score: 85, heard: alts[0] };
  const best = Math.max(...alts.map((a) => 1 - lev(norm(a), t) / Math.max(t.length, norm(a).length)));
  return { score: Math.round(Math.min(60, best * 70)), heard: alts[0] };
}
// Máy hay tự đổi giữa dạng viết tắt và viết đủ (can't ↔ cannot, I will ↔ I'll): đưa chữ máy nghe về đúng dạng của câu mẫu
const SHORT = [["can't", "cannot"], ["can't", "can not"], ["won't", "will not"], ...["do", "does", "did", "is", "are", "was", "were", "have", "has", "had", "could", "would", "should"].map((v) => [`${v}n't`, `${v} not`]),
  ["i'm", "i am"], ...["i", "you", "we", "they", "he", "she", "it"].flatMap((p) => [[`${p}'ll`, `${p} will`], ...(/^(you|we|they)$/.test(p) ? [[`${p}'re`, `${p} are`]] : /^(he|she|it)$/.test(p) ? [[`${p}'s`, `${p} is`]] : []), [`${p}'d`, `${p} would`]]),
  ...["i", "you", "we", "they"].map((p) => [`${p}'ve`, `${p} have`]), ...["that", "what", "where", "there", "who", "how", "here"].map((p) => [`${p}'s`, `${p} is`]),
  ["let's", "let us"], ["wanna", "want to"], ["gonna", "going to"]];
// Bỏ mất dấu ' mà thành từ khác, đọc khác (I'll ≠ ill, we're ≠ were): không được coi là cùng một từ
const NOT_SAME = new Set(["ill", "id", "well", "wed", "were", "shell", "shed", "hell"]);
const times = (s, x) => s.split(` ${x} `).length - 1;
function matchForm(target, heard) {
  let h = ` ${heard} `;
  const t = ` ${target} `;
  for (const w of new Set(target.split(" "))) { // máy ghi thiếu dấu ': dont, thats
    const bare = w.replace(/'/g, "");
    if (bare !== w && !NOT_SAME.has(bare) && !times(t, bare)) h = h.split(` ${bare} `).join(` ${w} `);
  }
  for (const [s, l] of SHORT) for (const [want, got] of [[s, l], [l, s]])
    while (times(h, want) < times(t, want) && times(h, got)) h = h.replace(` ${got} `, ` ${want} `);
  // Viết liền hay viết rời thì đọc như nhau: every day ↔ everyday, football ↔ foot ball
  const tw = target.split(" "), out = [];
  const pairOf = new Map(tw.slice(1).map((w, k) => [tw[k] + w, `${tw[k]} ${w}`])), whole = new Set(tw);
  const aw = h.trim().split(" ");
  for (let k = 0; k < aw.length; k++) {
    if (k + 1 < aw.length && whole.has(aw[k] + aw[k + 1])) { out.push(aw[k] + aw[k + 1]); k++; }
    else out.push(!whole.has(aw[k]) && pairOf.get(aw[k]) || aw[k]);
  }
  return out.join(" ");
}
export function scoreSentence(target, alts) {
  const nt = norm(target), tw = nt.split(" ");
  let best = { score: -1 };
  for (const a of alts) {
    const aw = matchForm(nt, norm(a)).split(" ");
    const L = Array.from({ length: tw.length + 1 }, () => Array(aw.length + 1).fill(0));
    for (let i = 1; i <= tw.length; i++) for (let j = 1; j <= aw.length; j++)
      L[i][j] = sameSound(tw[i - 1], aw[j - 1]) ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
    const marks = tw.map(() => false);
    for (let i = tw.length, j = aw.length; i > 0 && j > 0;) {
      if (sameSound(tw[i - 1], aw[j - 1])) { marks[i - 1] = true; i--; j--; }
      else if (L[i - 1][j] >= L[i][j - 1]) i--; else j--;
    }
    const score = Math.round((L[tw.length][aw.length] / tw.length) * 100);
    if (score > best.score) best = { score, marks, heard: a, aw };
  }
  const errs = [];
  tw.forEach((w, k) => {
    if (best.marks[k]) return;
    for (const h of best.aw) {
      if (tw.includes(h)) continue;
      const e = analyze(w, h);
      if (e && !errs.some((x) => x.key === e.key)) { errs.push({ ...e, word: w }); break; }
    }
  });
  return { ...best, words: tw, errs };
}
export const toStars = (avg) => (avg >= 90 ? 3 : avg >= 75 ? 2 : avg >= 55 ? 1 : 0);

// 🎯 Nói cho máy phân biệt: người học đọc liền "A B" (ví dụ "ship sheep"). Mỗi nửa được chấm như một từ;
// nếu máy nghe A thành đúng B (hoặc ngược lại) thì nửa đó 0 điểm, vì người nghe sẽ hiểu sai.
const toks = (s) => norm(s).split(" ").filter(Boolean);
export function scorePair(a, b, alts) {
  let best = null;
  for (const alt of alts.length ? alts : [""]) {
    const w = toks(alt);
    const ha = w[0] || "", hb = w.length >= 2 ? w[w.length - 1] : "";
    const half = (target, other, heard) => {
      if (!heard) return { score: 0, heard };
      if (sameSound(norm(other), norm(heard)) && !sameSound(norm(target), norm(heard)) && norm(other) !== norm(target)) return { score: 0, heard, swapped: true };
      return { ...scoreWord(target, [heard]), heard };
    };
    const A = half(a, b, ha), B = half(b, a, hb);
    const score = Math.round((A.score + B.score) / 2);
    if (!best || score > best.score) best = { score, A, B, heard: alt };
  }
  const bad = best.A.score < 75 ? [a, best.A] : best.B.score < 75 ? [b, best.B] : null;
  best.err = bad && bad[1].heard ? analyze(bad[0], bad[1].heard) : null;
  if (best.err) best.err = { ...best.err, word: bad[0] };
  best.swap = !!(best.A.swapped || best.B.swapped);
  return best;
}

// 🥁 Nhấn câu: người học chạm các từ cho là được NHẤN. strongIdx: chỉ số các từ nội dung (được nhấn) trong câu n từ.
// Điểm = 100 trừ phần trăm từ bị sai (nhấn nhầm từ chức năng hoặc bỏ sót từ nội dung); lỗi trả về là lỗi ĐẦU TIÊN,
// ưu tiên "nhấn nhầm" vì đó là lỗi người học đọc đều từng tiếng hay mắc. missed/wrong: chỉ số các từ sai để tô màu.
export function scoreStress(strongIdx, pickedIdx, n) {
  const strong = new Set(strongIdx), picked = new Set(pickedIdx);
  const wrong = [...picked].filter((i) => !strong.has(i)).sort((a, b) => a - b);
  const missed = [...strong].filter((i) => !picked.has(i)).sort((a, b) => a - b);
  const score = Math.max(0, Math.round(100 * (1 - (wrong.length + missed.length) / Math.max(1, n))));
  const err = wrong.length ? { key: "Nhấn nhầm từ chức năng", index: wrong[0] } : missed.length ? { key: "Bỏ nhấn từ nội dung", index: missed[0] } : null;
  return { score, wrong, missed, err };
}
