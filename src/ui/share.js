// Thẻ chia sẻ thành tích: vẽ ảnh PNG bằng Canvas (1080×1350, hợp mạng xã hội), chia sẻ hoặc tải về.
import { store, rankOf, REAL, CAT_NAME, bestProgress } from "../engine/game.js";
import { BADGES } from "../engine/achievements.js";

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
  text("Luyện phát âm tiếng Anh", 80, 200, 34, "#94a3b8", 400);
  // Ba chỉ số chính
  const stats = [["🔥", `${s.streak}`, "ngày liên tiếp"], ["⭐", `${s.xp}`, "XP"], ["🏅", `${Object.keys(s.badges).length}/${BADGES.length}`, "huy hiệu"]];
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
  text(best ? `📈 ${CAT_NAME[best.cat]} +${best.delta} điểm` : "📈 Đang trên đường tiến bộ!", 80, 670, 44);
  // 4 nhóm điểm cao nhất
  const rows = REAL.map((w) => [CAT_NAME[w.cat], s.skill[w.cat]]).filter((r) => r[1] != null).sort((a, b) => b[1] - a[1]).slice(0, 4);
  rows.forEach(([name, v], i) => {
    const y = 760 + i * 110;
    text(name, 80, y, 34, "#f1f5f9", 600);
    g.fillStyle = "#334155"; g.beginPath(); g.roundRect(80, y + 22, 760, 22, 11); g.fill();
    g.fillStyle = "#38bdf8"; g.beginPath(); g.roundRect(80, y + 22, Math.max(22, 7.6 * v), 22, 11); g.fill();
    text(`${v}`, 1000, y + 42, 36, "#f1f5f9", 700, "right");
  });
  text("🦜 Mo: \"Luyện cùng mình nhé!\"", 80, 1250, 36, "#94a3b8", 400);
  return { rows: rows.length };
}

export async function shareCard() {
  const c = document.createElement("canvas");
  drawCard(c);
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const file = new File([blob], "pronunciation-quest.png", { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Pronunciation Quest", text: "Mình đang luyện phát âm tiếng Anh với Pronunciation Quest!" }); return "shared"; }
    catch (e) { if (e.name === "AbortError") return "cancelled"; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "pronunciation-quest.png";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return "downloaded";
}
