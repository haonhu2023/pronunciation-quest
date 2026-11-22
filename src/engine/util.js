// Hàm tiện ích thuần (chạy được cả trong trình duyệt và Node).
export const norm = (s) => s.toLowerCase().replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();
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
