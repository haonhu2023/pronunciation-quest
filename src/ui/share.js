// Thẻ chia sẻ thành tích: vẽ ảnh PNG bằng Canvas (1080×1350, hợp mạng xã hội), chia sẻ hoặc tải về.
import { store, rankOf, REAL, CAT_NAME, bestProgress } from "../engine/game.js";
import { BADGES } from "../engine/achievements.js";
import { t } from "../i18n/index.js";

export function drawCard(canvas) {
  const W = 1080, H = 1350, s = store.save;
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d");
  if (!g.roundRect) g.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); }; // Safari cũ
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0f172a"); bg.addColorStop(1, "#1e293b");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const text = (t, x, y, size, color = "#f1f5f9", weight = 700, align = "left") => {
    g.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y);
  };
  text("🎤 Pronunciation Quest", 80, 140, 56);
  text(t("Luyện phát âm tiếng Anh"), 80, 200, 34, "#94a3b8", 400);
  // Ba chỉ số chính
  const stats = [["🔥", `${s.streak}`, t("ngày liên tiếp")], ["⭐", `${s.xp}`, "XP"], ["🏅", `${Object.keys(s.badges).length}/${BADGES.length}`, t("huy hiệu")]];
  stats.forEach(([icon, v, label], i) => {
    const x = 80 + i * 320;
    g.fillStyle = "#0b1222"; g.beginPath(); g.roundRect(x, 260, 290, 230, 28); g.fill();
    text(icon, x + 30, 340, 56, "#f1f5f9", 400);
    text(v, x + 30, 430, 64);
    text(label, x + 30, 470, 28, "#94a3b8", 400);
  });
  text(rankOf(s.xp), 80, 580, 44, "#fbbf24");
  // Tiến bộ nổi bật
  const best = bestProgress();
  text(best ? `📈 ${t("{c} +{n} điểm", { c: CAT_NAME[best.cat], n: best.delta })}` : t("📈 Đang trên đường tiến bộ!"), 80, 670, 44);
  // 4 nhóm điểm cao nhất
  const rows = REAL.map((w) => [CAT_NAME[w.cat], s.skill[w.cat]]).filter((r) => r[1] != null).sort((a, b) => b[1] - a[1]).slice(0, 4);
  rows.forEach(([name, v], i) => {
    const y = 760 + i * 110;
    text(name, 80, y, 34, "#f1f5f9", 600);
    g.fillStyle = "#334155"; g.beginPath(); g.roundRect(80, y + 22, 760, 22, 11); g.fill();
    g.fillStyle = "#38bdf8"; g.beginPath(); g.roundRect(80, y + 22, Math.max(22, 7.6 * v), 22, 11); g.fill();
    text(`${v}`, 1000, y + 42, 36, "#f1f5f9", 700, "right");
  });
  text(t("🦜 Mo: “Luyện cùng mình nhé!”"), 80, 1250, 36, "#94a3b8", 400);
  return { rows: rows.length };
}

export async function shareCard() {
  const c = document.createElement("canvas");
  drawCard(c);
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const file = new File([blob], "pronunciation-quest.png", { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Pronunciation Quest", text: t("Mình đang luyện phát âm tiếng Anh với Pronunciation Quest!") }); return "shared"; }
    catch (e) { if (e.name === "AbortError") return "cancelled"; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "pronunciation-quest.png";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return "downloaded";
}

// Thẻ thách đấu líu lưỡi: ảnh 1080×1080 để gửi bạn bè
export function drawTwisterCard(canvas, text, score) {
  const W = 1080, H = 1080;
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d");
  if (!g.roundRect) g.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#1e1b4b"); bg.addColorStop(1, "#0f172a");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const put = (t, x, y, size, color = "#f1f5f9", weight = 700, align = "center") => {
    g.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y);
  };
  // Xuống dòng câu líu lưỡi cho vừa khung
  const lines = [], words = text.split(" ");
  g.font = `700 64px system-ui, sans-serif`;
  let cur = "";
  for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (g.measureText(t).width > 880 && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur);
  put(t("🌀 THỬ THÁCH LÍU LƯỠI"), W / 2, 150, 48, "#fbbf24");
  g.fillStyle = "#0b1222"; g.beginPath(); g.roundRect(80, 210, 920, 60 + lines.length * 80, 32); g.fill();
  lines.forEach((l, i) => put(`${i === 0 ? "“" : ""}${l}${i === lines.length - 1 ? "”" : ""}`, W / 2, 300 + i * 80, 60));
  const y = 320 + lines.length * 80;
  put(t("Mình được"), W / 2, y + 40, 44, "#94a3b8", 400);
  put(`${score}/100`, W / 2, y + 170, 150, score >= 75 ? "#4ade80" : score >= 55 ? "#fbbf24" : "#f87171");
  put(t("Bạn dám thử không? 😏"), W / 2, y + 270, 52);
  put(t("🎤 Pronunciation Quest · 🦜 Mo đang chờ bạn"), W / 2, H - 60, 32, "#94a3b8", 400);
  return lines.length;
}
export async function shareTwister(text, score) {
  const c = document.createElement("canvas");
  drawTwisterCard(c, text, score);
  return shareCanvas(c, t("thach-dau-liu-luoi.png"), t("Mình đọc “{s}” được {n}/100. Bạn dám thử không? 😏", { s: text, n: score }));
}
async function shareCanvas(c, name, msg) {
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Pronunciation Quest", text: msg }); return "shared"; }
    catch (e) { if (e.name === "AbortError") return "cancelled"; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return "downloaded";
}

// Thẻ "Tuần này của mình": 1080×1080
export function drawWeekCard(canvas, r) {
  const W = 1080, H = 1080;
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d");
  if (!g.roundRect) g.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0f172a"); bg.addColorStop(1, "#14532d");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const put = (s, x, y, size, color = "#f1f5f9", weight = 700, align = "center") => {
    g.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y);
  };
  put(t("📈 TUẦN NÀY CỦA MÌNH"), W / 2, 140, 52, "#fbbf24");
  const tiles = [[`${r.days}/7`, t("ngày luyện")], [`${r.mins}′`, t("phút luyện")], [`${r.answers}`, t("câu đã làm")], [r.acc == null ? "–" : `${r.acc}%`, t("trả lời đúng")]];
  tiles.forEach(([v, label], i) => {
    const x = 90 + (i % 2) * 460, y = 220 + Math.floor(i / 2) * 260;
    g.fillStyle = "#0b1222"; g.beginPath(); g.roundRect(x, y, 440, 230, 28); g.fill();
    put(v, x + 220, y + 130, 96); put(label, x + 220, y + 190, 34, "#94a3b8", 400);
  });
  if (r.best) put(`🚀 ${CAT_NAME[r.best.cat] || r.best.cat} +${r.best.delta}`, W / 2, 850, 52, "#4ade80");
  put(`🔥 ${r.streak} · 🚑 ${r.accidents} · 🏅 ${r.badges}`, W / 2, 930, 44);
  put(t("🎤 Pronunciation Quest · 🦜 Mo đang chờ bạn"), W / 2, H - 50, 32, "#94a3b8", 400);
}
export async function shareWeek(r) {
  const c = document.createElement("canvas");
  drawWeekCard(c, r);
  return shareCanvas(c, t("tuan-nay-cua-minh.png"), t("Tuần này mình luyện phát âm {d}/7 ngày, {m} phút! 💪", { d: r.days, m: r.mins }));
}
