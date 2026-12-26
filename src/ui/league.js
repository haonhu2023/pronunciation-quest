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

// Kết quả tuần trước (hiện tới khi bấm "Đã xem") và ô giải đấu trong lưới trò chơi ở trang chính
export function leagueResultHTML() {
  checkRollover();
  const h = lastHTML(ensureLeague(store.save));
  return h && `<div class="card">${h}</div>`;
}
export function leagueTileHTML() {
  const s = store.save, L = ensureLeague(s), me = standings(s).find((x) => x.you), z = zoneOf(me.rank, L.tier), [ico, ...name] = tierName(L.tier).split(" ");
  return `<button class="mode lgcard" id="go-league"><span>${ico}</span><b>${name.join(" ")}</b><small>${t("Hạng {r}/{n}", { r: me.rank, n: SIZE })}${z === "up" ? " ▲" : z === "down" ? " ▼" : ""} · ${t("còn {n} ngày", { n: daysLeft(Date.now()) })}</small></button>`;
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
