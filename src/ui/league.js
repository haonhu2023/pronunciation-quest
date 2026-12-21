// 🏆 Giải đấu tuần: thẻ ở màn chính, màn bảng xếp hạng, thẻ tổng kết tuần trước. Logic ở engine/league.js.
import { esc } from "../engine/util.js";
import { store } from "../engine/game.js";
import { persist } from "../engine/storage.js";
import { SIZE, UP, DOWN, TIERS, ensureLeague, standings, rollover, daysLeft, zoneOf, tierInfo, rewardOf, weeklyXp } from "../engine/league.js";
import { $, app, nav, header } from "./dom.js";
import { celebrate } from "./fx.js";
import { t } from "../i18n/index.js";

let goBack = () => {};
export const setLeagueBack = (fn) => (goBack = fn);
const tierName = (i) => { const x = tierInfo(i); return `${x.icon} ${t("Giải {name}", { name: x.name })}`; };

// Sang tuần mới khi app đang mở → tổng kết ngay (an toàn khi gọi nhiều lần)
export function checkRollover() {
  const r = rollover(store.save);
  if (r) { persist(store.save); header(); }
  return r;
}

function lastHTML(L) {
  const r = L.last;
  if (!r || r.seen) return "";
  const move = r.to > r.from ? t("Lên {tier}!", { tier: tierName(r.to) }) : r.to < r.from ? t("Xuống {tier}", { tier: tierName(r.to) }) : t("Giữ hạng ở {tier}", { tier: tierName(r.to) });
  return `<div class="lglast ${r.to > r.from ? "up" : r.to < r.from ? "down" : ""}" id="lg-last">
    <b>${r.rank === 1 && r.xp > 0 ? "🏆 " : ""}${t("Tuần trước: hạng {r}/{n}", { r: r.rank, n: SIZE })}</b> · ${r.xp} XP<br>
    ${move}${r.coins ? ` · +${r.coins} 🪙` : ""}
    <div class="row" style="justify-content:flex-start;margin-top:4px"><button class="ghost small" id="lg-ok">${t("Đã xem")}</button></div></div>`;
}
function bindLast(again) {
  const b = $("#lg-ok");
  if (b) b.onclick = () => { const L = ensureLeague(store.save); if (L.last) L.last.seen = true; persist(store.save); again(); };
}

export function leagueCardHTML() {
  checkRollover();
  const s = store.save, L = ensureLeague(s), me = standings(s).find((x) => x.you), d = daysLeft(Date.now());
  const z = zoneOf(me.rank, L.tier);
  return `<div class="card lgcard"><div class="pc-top"><b>${tierName(L.tier)}</b><small class="sub">${t("còn {n} ngày", { n: d })}</small></div>
    ${lastHTML(L)}
    <p style="margin:6px 0 0">${t("Hạng {r}/{n}", { r: me.rank, n: SIZE })} · ${t("{x} XP tuần này", { x: me.xp })}
      ${z === "up" ? `<span class="lgz up">▲ ${t("vùng lên hạng")}</span>` : z === "down" ? `<span class="lgz down">▼ ${t("vùng xuống hạng")}</span>` : ""}</p>
    <div class="row" style="justify-content:flex-start;margin-top:4px"><button class="ghost small" id="go-league">📊 ${t("Xem bảng xếp hạng")}</button></div></div>`;
}
export function bindLeagueCard(home) {
  const b = $("#go-league");
  if (b) b.onclick = () => { setLeagueBack(home); leagueScreen(); };
  bindLast(home);
}

export function leagueScreen() {
  nav("home");
  checkRollover();
  const s = store.save, L = ensureLeague(s), rows = standings(s), d = daysLeft(Date.now());
  const top = L.tier < TIERS.length - 1, bottom = L.tier > 0;
  app().innerHTML = `<button class="back" id="bk">← ${t("Quay lại")}</button>
    <h2>${tierName(L.tier)}</h2>
    <p class="sub">${t("Tuần này còn {n} ngày · XP của bạn: {x}", { n: d, x: weeklyXp(s) })}</p>
    ${lastHTML(L)}
    <ol class="lgtable" aria-label="${t("Bảng xếp hạng tuần")}">${rows.map((r) => {
      const z = zoneOf(r.rank, L.tier), rw = rewardOf(r.rank);
      return `<li class="lgrow ${z}${r.you ? " you" : ""}" ${r.you ? 'id="lg-me" aria-current="true"' : ""}>
        <span class="lgr">${r.rank}</span><span class="lgn">${r.you ? `🦜 <b>${t("Bạn")}</b>` : `🤖 ${esc(r.name)}`}</span>
        <span class="lgx">${r.xp} XP${rw ? ` <small class="sub">· ${rw}🪙</small>` : ""}</span></li>`;
    }).join("")}</ol>
    <div class="card"><small class="sub">${[
      top ? t("Cuối tuần (hết Chủ nhật), {n} người đứng đầu lên giải trên.", { n: UP }) : t("Đây là giải cao nhất: giữ vị trí càng cao càng tốt."),
      bottom ? t("{n} người cuối bảng xuống giải dưới.", { n: DOWN }) : "",
      t("Thưởng: hạng 1 +50 xu, hạng 2–3 +30 xu, hạng 4–10 +10 xu (tuần có luyện)."),
      t("XP tính từ đầu tuần: mọi bài luyện, level, nhiệm vụ đều cộng."),
      t("🤖 Đối thủ là người chơi ảo do máy mô phỏng (ứng dụng chạy offline, không có máy chủ), không phải người thật.")
    ].filter(Boolean).join(" ")}</small></div>`;
  $("#bk").onclick = () => goBack();
  bindLast(leagueScreen);
  const me = $("#lg-me");
  if (me && me.scrollIntoView) me.scrollIntoView({ block: "center" });
  if (L.last && !L.last.seen && L.last.to > L.last.from) celebrate();
}
