// Huy hiệu: mỗi cái là điều kiện thuần trên dữ liệu lưu. Mở khóa một lần, ghi ngày.
import { REAL, complete, progressSince } from "./game.js";
import { t } from "../i18n/index.js";
import { clearedCount, threeStarCount, totalLevels } from "./path.js";

export const BADGE_XP = 30;
const st = (s, k) => (s.stats && s.stats[k]) || 0;
const best = (s, k) => (s.best && s.best[k]) || 0;
export const BADGES = [
  { id: "first_diag", icon: "🩺", name: "Khám tổng quát", desc: "Làm bài kiểm tra đầu vào", test: (s) => !!s.diag },
  { id: "first_stage", icon: "🚩", name: "Bước đầu tiên", desc: "Qua màn đầu tiên", test: (s) => st(s, "stages") >= 1 },
  { id: "three_stars", icon: "⭐", name: "Hoàn hảo", desc: "Đạt 3 sao ở một màn", test: (s) => Object.values(s.prog).some((p) => Object.values(p).some((v) => v >= 3)) },
  { id: "streak3", icon: "🔥", name: "Ba ngày liền", desc: "Chuỗi 3 ngày", test: (s) => s.streak >= 3 },
  { id: "streak7", icon: "🔥", name: "Một tuần bền bỉ", desc: "Chuỗi 7 ngày", test: (s) => s.streak >= 7 },
  { id: "streak30", icon: "🏅", name: "Tháng kỷ luật", desc: "Chuỗi 30 ngày", test: (s) => s.streak >= 30 },
  { id: "xp500", icon: "💪", name: "Chăm chỉ", desc: "Đạt 500 XP", test: (s) => s.xp >= 500 },
  { id: "xp1500", icon: "🚀", name: "Không thể cản", desc: "Đạt 1500 XP", test: (s) => s.xp >= 1500 },
  { id: "correct100", icon: "🎯", name: "Trăm phát trăm trúng", desc: "Trả lời đúng 100 câu", test: (s) => st(s, "correct") >= 100 },
  { id: "review10", icon: "📅", name: "Ôn đều tay", desc: "Hoàn thành 10 lượt Ôn hôm nay", test: (s) => st(s, "reviews") >= 10 },
  { id: "srs_master", icon: "🧠", name: "Nhớ lâu", desc: "Một mục lên hộp ôn tập cao nhất", test: (s) => Object.values(s.srs).some((r) => r.b >= 5) },
  { id: "record10", icon: "🎙️", name: "Tai thính", desc: "Ghi âm so sánh 10 lần", test: (s) => st(s, "records") >= 10 },
  { id: "speed20", icon: "⚡", name: "Phản xạ nhanh", desc: "Đạt 20 điểm ở chế độ Tốc độ", test: (s) => best(s, "speed") >= 20 },
  { id: "survival15", icon: "❤️", name: "Lì đòn", desc: "Trụ qua 15 câu ở Sinh tồn", test: (s) => best(s, "survival") >= 15 },
  { id: "boss_first", icon: "⚔️", name: "Diệt boss đầu tiên", desc: "Đánh bại một boss", test: (s) => Object.keys(s.boss).length >= 1 },
  { id: "boss_all", icon: "👑", name: "Bá chủ", desc: "Đánh bại boss của mọi thế giới", test: (s) => REAL.every((w) => s.boss[w.id]) },
  { id: "th_sniper", icon: "👅", name: "Xạ thủ TH", desc: "Kỹ năng Âm TH từ 80", test: (s) => (s.skill.th ?? 0) >= 80 },
  { id: "final_hero", icon: "🔚", name: "Không nuốt âm", desc: "Kỹ năng Âm cuối từ 80", test: (s) => (s.skill.final ?? 0) >= 80 },
  { id: "progress20", icon: "📈", name: "Tiến bộ rõ rệt", desc: "Một nhóm tăng 20 điểm so với lần đầu", test: (s) => s.diag && Object.keys(s.skill).some((c) => (progressSince(c)?.delta ?? 0) >= 20) },
  { id: "all_worlds", icon: "🗺️", name: "Nhà thám hiểm", desc: "Hoàn thành mọi thế giới", test: () => REAL.every(complete) },
  { id: "quests_all", icon: "🎁", name: "Ngày trọn vẹn", desc: "Xong cả 3 nhiệm vụ trong một ngày", test: (s) => st(s, "questDays") >= 1 },
  { id: "twister", icon: "🌀", name: "Lưỡi dẻo", desc: "Đọc một câu líu lưỡi từ 90 điểm", test: (s) => best(s, "twister") >= 90 },
  { id: "pairs10", icon: "🎯", name: "Miệng phân minh", desc: "Đọc đúng cả hai từ của một cặp 10 lần", test: (s) => st(s, "pairs") >= 10 },
  { id: "accident1", icon: "🚑", name: "Tai nạn đầu tiên", desc: "Mở thẻ Tai nạn phát âm đầu tiên", test: (s) => Object.keys(s.accidents || {}).length >= 1 },
  { id: "accident10", icon: "📒", name: "Nhà sưu tầm tai nạn", desc: "Mở 10 thẻ trong Sổ tai nạn", test: (s) => Object.keys(s.accidents || {}).length >= 10 },
  { id: "levelup1", icon: "🧗", name: "Leo bậc", desc: "Qua thử thách lên bậc đầu tiên", test: (s) => st(s, "levelups") >= 1 },
  { id: "path10", icon: "🧗", name: "Leo núi", desc: "Qua 10 level trên Đường chinh phục", test: (s) => clearedCount(s) >= 10 },
  { id: "path50", icon: "⛰️", name: "Nửa chặng đường", desc: "Qua 50 level trên Đường chinh phục", test: (s) => clearedCount(s) >= 50 },
  { id: "path_all", icon: "🏔️", name: "Chinh phục đỉnh", desc: "Qua mọi level trên Đường chinh phục", test: (s) => clearedCount(s) >= totalLevels(s) },
  { id: "path3x30", icon: "🌟", name: "Sao sáng", desc: "Đạt 3 sao ở 30 level", test: (s) => threeStarCount(s) >= 30 },
  { id: "league_gold", icon: "🥇", name: "Giải Vàng", desc: "Lên Giải Vàng trong giải đấu tuần", test: (s) => (s.league?.best || 0) >= 2 },
  { id: "league_diamond", icon: "💎", name: "Kim cương", desc: "Lên Giải Kim cương trong giải đấu tuần", test: (s) => (s.league?.best || 0) >= 4 },
  { id: "league_win", icon: "🏆", name: "Vô địch tuần", desc: "Đứng hạng 1 khi giải đấu tuần kết thúc", test: (s) => (s.league?.wins || 0) >= 1 },
  { id: "mastery3", icon: "🏆", name: "Cao thủ", desc: "Thạo cả 3 bậc của một nhóm âm", test: (s) => Object.values(s.mastery || {}).some((m) => m >= 3) }
];
for (const b of BADGES) { b.name = t(b.name); b.desc = t(b.desc); }
// Trả về danh sách huy hiệu vừa mở (và ghi vào save.badges)
export function checkBadges(save, day) {
  const fresh = [];
  for (const b of BADGES) if (!save.badges[b.id] && b.test(save)) { save.badges[b.id] = day; fresh.push(b); }
  return fresh;
}
