// 🛠️ Sửa câu sai: lỗi dùng từ và ngữ pháp hay gặp. Chọn câu đúng → hiểu lý do → đọc to. Dùng chung lịch ôn với các câu khác.
// Dữ liệu: tools/lists.mjs (USAGE) → [câu đúng, câu sai, nghĩa, vì sao].
import { USAGE } from "../data/worlds.js";
import { canSay, pickFrom } from "./topics.js";
import { shuffle } from "./util.js";

export const USAGE_GROUPS = Object.keys(USAGE); // word, verb, prep, noun
// Xen kẽ các nhóm để một lượt không toàn giới từ
export const usageItems = () => {
  const lists = USAGE_GROUPS.map((g) => USAGE[g].map((d) => ({ type: "usage", d, cat: "usage", w: g }))), out = [];
  for (let k = 0; k < Math.max(...lists.map((l) => l.length)); k++) for (const l of lists) if (l[k]) out.push(l[k]);
  return out;
};
export const pickUsage = (save, n, opt) => pickFrom(save, usageItems(), n, opt);
export const usageRight = (save) => usageItems().filter((it) => canSay(save, it)).length;
// Tách phần khác nhau của hai câu để tô đậm: [đầu chung, phần đúng, phần sai, cuối chung]
export function usageDiff(good, bad) {
  const a = good.split(" "), b = bad.split(" ");
  let i = 0, j = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return [a.slice(0, i), a.slice(i, a.length - j), b.slice(i, b.length - j), a.slice(a.length - j)].map((x) => x.join(" "));
}
// Hai lựa chọn thì đoán bừa cũng đúng một nửa. Vì vậy câu đã chọn đúng thì lần sau phải TỰ GHÉP; ghép sai thì lại được chọn trước.
export const usageBuilds = (save, it) => canSay(save, it);
// Các từ để ghép: đủ câu đúng + từ gây nhiễu lấy từ câu sai (câu sai chỉ thiếu từ hoặc đảo từ thì thêm "of")
export function usageTiles(good, bad) {
  const [, g, b] = usageDiff(good, bad), have = g.split(" "), extra = b.split(" ").filter((w) => w && !have.includes(w));
  let out;
  do out = shuffle([...good.split(" "), ...(extra.length ? extra : ["of"])]); while (out.join(" ").startsWith(good)); // không để sẵn đáp án
  return out;
}
