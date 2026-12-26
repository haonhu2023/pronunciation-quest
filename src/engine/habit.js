// Thói quen luyện: tổng số ngày (không bao giờ mất, khác với chuỗi), ngày nghỉ, lúc nên mời ghi nhật ký giọng nói. Thuần.
import { dayStr } from "./util.js";

export const COMEBACK_DAYS = 3, COMEBACK_SIZE = 4; // nghỉ từ 3 ngày: buổi đầu chỉ 4 câu
export const DIARY_GAP = 14;                       // ghi lại giọng sau mỗi 2 tuần
const diff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// daylog chỉ giữ 120 ngày, hist giữ 365 ngày: lấy số lớn nhất, và không bao giờ nhỏ hơn chuỗi hiện tại
export const activeDays = (save) => Math.max(save.streak || 0, save.hist.length, save.daylog.filter((e) => e.answers > 0).length);
export const daysAway = (save, now = Date.now()) => (save.last ? Math.max(0, diff(save.last, dayStr(now))) : 0);
export const isComeback = (save, now = Date.now()) => daysAway(save, now) >= COMEBACK_DAYS;
// Mời ghi giọng: lần đầu chỉ trong 3 ngày luyện đầu tiên (không nài mãi), sau đó mỗi DIARY_GAP ngày
export function diaryInvite({ first, last } = {}, days, now = Date.now()) {
  if (!first) return days <= 3 ? "first" : null;
  return diff((last || first).d, dayStr(now)) >= DIARY_GAP ? "again" : null;
}
// Ghi bản mới: bản đầu tiên giữ mãi để so sánh; ghi lại ngay trong ngày đầu thì thay bản đầu
export function diaryPut({ first, last } = {}, rec) {
  return !first || (!last && first.d === rec.d) ? { first: rec } : { first, last: rec };
}
