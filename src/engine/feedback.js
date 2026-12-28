// 💬 Góp ý: ghép câu trả lời thành một đoạn chữ để người dùng TỰ gửi. App không gửi gì lên máy chủ nào.
import { activeDays } from "./habit.js";

export const FEEDBACK_AFTER = 3; // mời góp ý sau ngần này ngày luyện (đủ để có ý kiến), chỉ mời một lần
export const wantFeedback = (save) => !save.settings.fbAsked && activeDays(save) >= FEEDBACK_AFTER;
export const answersOf = (save) => save.daylog.reduce((n, e) => n + (e.answers || 0), 0);
// Chỉ tên loại máy, không lấy cả chuỗi userAgent
export function deviceOf(ua = "") {
  const os = /iphone|ipad|ipod/i.test(ua) ? "iPhone/iPad" : /android/i.test(ua) ? "Android" : /windows/i.test(ua) ? "Windows" : /mac os/i.test(ua) ? "Mac" : "Linux";
  const br = /edg/i.test(ua) ? "Edge" : /chrome|crios/i.test(ua) ? "Chrome" : /firefox|fxios/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "?";
  return `${os} · ${br}`;
}
// qa: [[câu hỏi, trả lời]]; "" khi chưa trả lời câu nào
export function feedbackText(qa, info = "") {
  const a = qa.map(([q, x]) => [q, String(x || "").trim()]).filter(([, x]) => x);
  return a.length ? ["💬 Pronunciation Quest", ...a.map(([q, x]) => `• ${q}\n${x}`), ...(info ? [`(${info})`] : [])].join("\n\n") : "";
}
export const issueUrl = (text) => `https://github.com/haonhu2023/pronunciation-quest/issues/new?title=${encodeURIComponent("Góp ý / Feedback")}&body=${encodeURIComponent(text.slice(0, 4000))}`;
