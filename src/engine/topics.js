// 💬 Câu dùng ngay: câu nói được ngoài đời, theo mục đích học người chơi tự chọn. Thuần, test được bằng Node.
import { TOPICS } from "../data/worlds.js";
import { t } from "../i18n/index.js";
import { itemKey, PASS } from "./srs.js";
import { dayStr, shuffle } from "./util.js";

export const TOPIC_IDS = Object.keys(TOPICS), DEFAULT_TOPIC = "daily", TOPIC_SET = 5;
export const TOPIC_ICON = { daily: "☕", travel: "✈️", work: "💼", study: "🎓" };
export const topicName = (id) => ({ daily: t("Giao tiếp hằng ngày"), travel: t("Du lịch"), work: t("Công việc"), study: t("Phỏng vấn, du học") })[id];
// Mục đích đang chọn; chưa chọn (người chơi cũ) hoặc dữ liệu lạ thì dùng giao tiếp hằng ngày
export const topicOf = (save) => (TOPIC_IDS.includes(save.settings.topic) ? save.settings.topic : DEFAULT_TOPIC);
export const topicItems = (id) => TOPICS[id].map((d) => ({ type: "sent", d, cat: "topic", w: id }));
// "Nói được" = lần đọc GẦN NHẤT của câu đó đạt PASS điểm trở lên
export const canSay = (save, item) => { const r = save.srs[itemKey(item)]; return !!r && r.s >= PASS; };
export const sayCount = (save, id) => topicItems(id).filter((it) => canSay(save, it)).length;
// Chọn n câu: đến hạn → chưa từng đọc → đọc chưa đạt → (chỉ khi fill) câu đã nói được, để luôn có gì mà luyện
export const pickTopic = (save, n, { id = topicOf(save), ...opt } = {}) => pickFrom(save, topicItems(id), n, opt);
export function pickFrom(save, items, n, { fill = false, now = Date.now() } = {}) {
  const today = dayStr(now), g = [[], [], [], []];
  for (const it of items) {
    const r = save.srs[itemKey(it)];
    g[!r ? 1 : r.due <= today ? 0 : r.s < PASS ? 2 : 3].push(it);
  }
  return [...g[0], ...g[1], ...g[2], ...(fill ? shuffle(g[3]) : [])].slice(0, n);
}
