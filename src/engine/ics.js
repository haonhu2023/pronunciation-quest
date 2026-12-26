// Tạo file lịch (.ics) nhắc luyện mỗi ngày: mở bằng app Lịch trên điện thoại/máy tính, không cần máy chủ.
import { t as tr } from "../i18n/index.js";
const pad = (n) => String(n).padStart(2, "0");
// Dòng dài hơn 75 byte phải gập theo chuẩn iCalendar (RFC 5545)
function fold(line) {
  const out = [];
  let cur = "", bytes = 0;
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length;
    if (bytes + b > 74) { out.push(cur); cur = " "; bytes = 1; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join("\r\n");
}
const esc = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
// time "HH:MM" theo giờ địa phương (dạng "floating": nhắc đúng giờ ở bất kỳ múi giờ nào)
export function makeIcs({ time = "20:00", title = tr("Luyện phát âm 5 phút 🦜"), url = "", start = new Date(), uid = "" } = {}) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m || +m[1] > 23 || +m[2] > 59) throw new Error(tr("Giờ không hợp lệ"));
  const d = `${start.getFullYear()}${pad(start.getMonth() + 1)}${pad(start.getDate())}`;
  const t = `${pad(+m[1])}${m[2]}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pronunciation Quest//VI", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:${uid || `pq-reminder-${d}${t}@pronunciation-quest`}`, `DTSTAMP:${stamp}`,
    `DTSTART:${d}T${t}`, "DURATION:PT10M", "RRULE:FREQ=DAILY",
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(tr("Mo đợi bạn nè! Mở app luyện 5 phút để giữ chuỗi ngày 🔥") + (url ? `\n${url}` : ""))}`,
    ...(url ? [`URL:${url}`] : []),
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
