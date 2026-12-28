// Hàm tiện ích thuần (chạy được cả trong trình duyệt và Node).
// Chuẩn hoá chữ để so sánh. Nhận dạng giọng của trình duyệt hay trả số bằng chữ số ("three" → "3", "thirty minutes"
// → "30 minutes", "sixth" → "6th", "nine" → "9:00"), nên chữ số được đổi ra chữ trước khi bỏ ký tự lạ; nếu không,
// người học đọc đúng "three" vẫn bị chấm sai.
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export function numWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numWords(n % 100) : "");
  if (n < 1e6) return numWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numWords(n % 1000) : "");
  return String(n);
}
const ORD = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
const ordWords = (n) => numWords(n).replace(/(\w+)$/, (w) => ORD[w] || (w.endsWith("y") ? w.slice(0, -1) + "ieth" : w + "th"));
const spellNums = (s) => s
  .replace(/(\d),(?=\d{3}\b)/g, "$1")
  .replace(/\b(\d{1,2}):00\b/g, "$1")
  .replace(/\b(\d+)(st|nd|rd|th)\b/gi, (_, d) => " " + ordWords(+d) + " ")
  .replace(/(\d+)%/g, "$1 percent")
  .replace(/\d+/g, (d) => " " + numWords(+d) + " ");
export const norm = (s) => spellNums(s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’]/g, "'")).replace(/&/g, " and ").replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();
export function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
export const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);
// Ngày theo giờ địa phương của máy (YYYY-MM-DD), để "hôm nay" khớp với người chơi chứ không theo UTC
export const dayStr = (t) => {
  const d = new Date(t), p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
// Cộng n ngày vào chuỗi ngày (tính ở giữa trưa để tránh lệch giờ mùa hè)
export const addDays = (day, n) => { const [y, m, d] = day.split("-").map(Number); return dayStr(new Date(y, m - 1, d + n, 12)); };
export const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0);
