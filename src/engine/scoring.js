// Chấm điểm từ/câu dựa trên các phương án máy nghe được.
import { norm, lev } from "./util.js";
import { analyze } from "./analyze.js";

export function scoreWord(target, alts) {
  const t = norm(target);
  if (!alts.length) return { score: 0, heard: "" };
  if (norm(alts[0]) === t) return { score: 100, heard: alts[0] };
  if (alts.some((a) => norm(a) === t)) return { score: 85, heard: alts[0] };
  const best = Math.max(...alts.map((a) => 1 - lev(norm(a), t) / Math.max(t.length, norm(a).length)));
  return { score: Math.round(Math.min(60, best * 70)), heard: alts[0] };
}
export function scoreSentence(target, alts) {
  const tw = norm(target).split(" ");
  let best = { score: -1 };
  for (const a of alts) {
    const aw = norm(a).split(" ");
    const L = Array.from({ length: tw.length + 1 }, () => Array(aw.length + 1).fill(0));
    for (let i = 1; i <= tw.length; i++) for (let j = 1; j <= aw.length; j++)
      L[i][j] = tw[i - 1] === aw[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
    const marks = tw.map(() => false);
    for (let i = tw.length, j = aw.length; i > 0 && j > 0;) {
      if (tw[i - 1] === aw[j - 1]) { marks[i - 1] = true; i--; j--; }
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
