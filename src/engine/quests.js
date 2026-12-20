// Nhiệm vụ hằng ngày: 3 nhiệm vụ chọn cố định theo ngày (ai mở app cùng ngày cũng như nhau trên máy đó),
// tiến độ cập nhật theo sự kiện. Thuần, test được bằng Node.
import { CAT_NAME } from "./game.js";
import { t } from "../i18n/index.js";

export const QUEST_XP = 20, ALL_BONUS_XP = 50;
// metric: loại sự kiện đếm; need(ctx): mục tiêu; text(ctx)
export const TEMPLATES = [
  { id: "correct", metric: "correct", goal: 10, text: () => t("Trả lời đúng 10 câu") },
  { id: "weak", metric: "correctCat", goal: 5, text: (c) => t("Trả lời đúng 5 câu nhóm {cat}", { cat: CAT_NAME[c.cat] || t("yếu nhất") }) },
  { id: "review", metric: "review", goal: 1, text: () => t("Hoàn thành một lượt Ôn hôm nay") },
  { id: "speed", metric: "speed15", goal: 1, text: () => t("Đạt từ 15 điểm ở chế độ ⚡ Tốc độ") },
  { id: "survival", metric: "survive8", goal: 1, text: () => t("Trụ qua 8 câu ở chế độ ❤️ Sinh tồn") },
  { id: "record", metric: "record", goal: 3, text: () => t("Ghi âm so sánh với mẫu 3 lần") },
  { id: "stage", metric: "stage", goal: 1, text: () => t("Qua 1 màn bất kỳ (≥ 1 sao)") },
  { id: "level", metric: "level", goal: 2, text: () => t("Qua 2 level trên 🧗 Đường chinh phục") },
  { id: "sentence", metric: "goodSentence", goal: 2, text: () => t("Đọc 2 câu đạt từ 80 điểm") }
];

// Băm chuỗi ngày thành số (FNV-1a) để chọn nhiệm vụ ổn định trong ngày
export function seedOf(day) {
  let h = 2166136261;
  for (const ch of day) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// Tạo 3 nhiệm vụ cho ngày `day`; weakCat: nhóm yếu nhất lúc tạo
export function makeQuests(day, weakCat) {
  const pool = [...TEMPLATES];
  let x = seedOf(day);
  const list = [];
  while (list.length < 3) {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    const t = pool.splice(x % pool.length, 1)[0];
    const ctx = { cat: weakCat };
    list.push({ id: t.id, metric: t.metric, goal: t.goal, cat: t.metric === "correctCat" ? weakCat : undefined, text: t.text(ctx), prog: 0, done: false });
  }
  return { d: day, list, bonus: false };
}
// Chữ của nhiệm vụ theo ngôn ngữ hiện tại (không dùng chữ đã lưu, vì người dùng có thể đổi ngôn ngữ)
export const questText = (it) => { const tp = TEMPLATES.find((x) => x.id === it.id); return tp ? tp.text({ cat: it.cat }) : it.text; };
// Đảm bảo save.quests là của hôm nay
export function ensureQuests(save, day, weakCat) {
  if (!save.quests || save.quests.d !== day) save.quests = makeQuests(day, weakCat);
  return save.quests;
}
// Sự kiện → các metric tăng thêm bao nhiêu
export function metricsOf(type, data = {}) {
  const m = {};
  const add = (k, n = 1) => (m[k] = (m[k] || 0) + n);
  if (type === "answer" && data.score >= 75) { add("correct"); add(`correctCat:${data.cat}`); }
  if ((type === "answer" && data.type === "sent" || type === "twister") && data.score >= 80) add("goodSentence");
  if (type === "review") add("review");
  if (type === "speed" && data.score >= 15) add("speed15");
  if (type === "survival" && data.streak >= 8) add("survive8");
  if (type === "record") add("record");
  if (type === "stage" && data.stars >= 1) add("stage");
  if (type === "level" && data.stars >= 1) add("level");
  return m;
}
// Cập nhật tiến độ; trả về {done: [nhiệm vụ vừa xong], bonus: true nếu vừa xong cả 3}
export function progressQuests(q, type, data) {
  const m = metricsOf(type, data), done = [];
  for (const it of q.list) {
    if (it.done) continue;
    const key = it.metric === "correctCat" ? `correctCat:${it.cat}` : it.metric;
    if (!m[key]) continue;
    it.prog = Math.min(it.goal, it.prog + m[key]);
    if (it.prog >= it.goal) { it.done = true; done.push(it); }
  }
  let bonus = false;
  if (!q.bonus && q.list.every((i) => i.done)) { q.bonus = true; bonus = true; }
  return { done, bonus };
}
