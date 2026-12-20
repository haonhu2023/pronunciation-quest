// 🧗 Đường chinh phục: thẻ trên trang chính, màn đường đi (các nút level xếp zíc-zắc), chơi level, màn kết quả.
// Logic nằm ở engine/path.js; ở đây chỉ nối DOM.
import { esc, avg } from "../engine/util.js";
import { store, recordSkill, CAT_NAME, scoresByCat } from "../engine/game.js";
import { adaptTail } from "../engine/levels.js";
import { persist } from "../engine/storage.js";
import { CH_LEN, levelInfo, levelItems, finishLevel, currentLevel, totalLevels, starsOf, cleared, playable, clearedCount,
  totalStars, chapterStars, chapterOrder, canSkip, skipItems, finishSkip, ensurePath, PASS } from "../engine/path.js";
import { $, app, toast, header, nav } from "./dom.js";
import { play } from "./play.js";
import { bossBattle } from "./modes.js";
import { BOSSES } from "../engine/modes.js";
import { track, streak, announce } from "./rewards.js";
import { celebrate, moHTML, moLine } from "./fx.js";
import { t } from "../i18n/index.js";
import { pathTheme } from "../engine/shop.js";
import { shopScreen, setShopBack } from "./shop.js";

let goHome = () => {};
export const setPathHome = (fn) => (goHome = fn);
const stars3 = (n) => `<span class="pst" aria-label="${t("{n}/3 sao", { n })}">${"★".repeat(n)}<i>${"☆".repeat(3 - n)}</i></span>`;

// Thẻ lớn trên trang chính
export function pathCardHTML() {
  const s = store.save, cur = currentLevel(s), N = totalLevels(s);
  if (cur > N) return `<div class="card pathcard"><b>🏔️ ${t("Bạn đã chinh phục cả {n} level!", { n: N })}</b>
    <div class="row" style="justify-content:flex-start"><button class="ghost" id="go-path">${t("Xem đường đi")}</button></div></div>`;
  const info = levelInfo(s, cur), done = cur - 1 - info.ch * CH_LEN;
  return `<div class="card pathcard"><div class="pc-top"><b>🧗 ${t("Đường chinh phục")}</b><small class="sub">${t("{a}/{n} level · {s}★", { a: clearedCount(s), n: N, s: totalStars(s) })}</small></div>
    <button class="big" id="go-level-n">▶️ ${info.boss ? "⚔️ " : ""}${`Level ${cur}`} · ${esc(info.w.title)}</button>
    <div class="pbar" title="${t("Chương {c}: {d}/{l} level", { c: info.ch + 1, d: done, l: CH_LEN })}"><i style="width:${(done / CH_LEN) * 100}%"></i></div>
    <p class="sub" style="margin:6px 0 0">${t("Chương {c}: {d}/{l} level", { c: info.ch + 1, d: done, l: CH_LEN })} · ${info.boss ? t("Boss chương!") : info.chest ? t("Có rương 🎁 ở level này") : t("~1 phút, 5 câu")}</p>
    <div class="row" style="justify-content:flex-start;margin-top:4px"><button class="ghost small" id="go-path">🗺️ ${t("Xem đường đi")}</button></div></div>`;
}
export function bindPathCard() {
  const g = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  g("#go-path", () => pathScreen());
  g("#go-level-n", () => startLevel(currentLevel(store.save)));
}

// Vị trí ngang của nút thứ k trong chương: đi zíc-zắc
const OFF = [0, 1, 2, 1, 0, -1, -2, -1, 0, 0];
function nodeHTML(s, n, cur) {
  const info = levelInfo(s, n), st = starsOf(s, n), done = cleared(s, n), open = playable(s, n);
  const ico = info.boss ? (done ? "🏆" : BOSSES[info.w.cat].icon) : done && info.chest ? "🎁" : String(n);
  const cls = ["pnode", done ? "done" : "", n === cur ? "cur" : "", open ? "" : "locked", info.boss ? "boss" : "", info.chest && !info.boss ? "chest" : ""].filter(Boolean).join(" ");
  const label = `${`Level ${n}`}${info.boss ? " · " + t("Boss") : ""}${done ? " · " + t("{n}/3 sao", { n: st }) : open ? "" : " · " + t("Đã khóa")}`;
  return `<div class="prow" style="--off:${OFF[info.k - 1]}"><button class="${cls}" data-n="${n}" aria-label="${esc(label)}" ${n === cur ? 'aria-current="step"' : ""}>
    <span class="pn">${open || done || info.boss ? ico : "🔒"}</span></button>${done && !info.boss ? stars3(st) : info.chest && !done && !info.boss ? `<span class="pchest">🎁</span>` : ""}</div>`;
}
export function pathScreen() {
  nav("home");
  const s = store.save, cur = currentLevel(s), N = totalLevels(s), order = chapterOrder(s), curCh = Math.floor((Math.min(cur, N) - 1) / CH_LEN);
  let html = `<button class="back" id="bk">← ${t("Bản đồ")}</button><h2>🧗 ${t("Đường chinh phục")}</h2>
    <p class="sub">${t("{a}/{n} level · {s}★ · 12 chương, mỗi chương 10 level, level 10 là Boss. Thứ tự chương theo điểm yếu của bạn.", { a: clearedCount(s), n: N, s: totalStars(s) })}
    <button class="ghost small" id="p-shop">🪙 ${t("Cửa hàng")}</button></p><div class="pwrap" data-pt="${pathTheme(s)}">`;
  order.forEach((wid, ch) => {
    const info = levelInfo(s, ch * CH_LEN + 1), w = info.w, skipped = !!ensurePath(s).skip[wid];
    if (ch > curCh + 1) return;
    html += `<div class="card pchap${ch === curCh ? " curch" : ""}"><div class="pch-h"><span class="ico">${w.icon}</span><div><b>${t("Chương {c}", { c: ch + 1 })}: ${esc(w.title)}</b><br>
      <small class="sub">${skipped ? "⏩ " + t("Đã nhảy cóc") : `${chapterStars(s, ch)}/${CH_LEN * 3}★`} · ${esc(CAT_NAME[w.cat] || "")}</small></div></div>
      ${canSkip(s, ch) ? `<div class="skipbox">⏩ ${t("Bạn đã khá ở nhóm này. Làm 5 câu khó (trung bình từ 80) để nhảy cóc cả chương?")} <button class="ghost small" id="skip" data-ch="${ch}">${t("Nhảy cóc")}</button></div>` : ""}
      <div class="ptrack">${Array.from({ length: CH_LEN }, (_, k) => nodeHTML(s, ch * CH_LEN + k + 1, cur)).join("")}</div></div>`;
  });
  if (curCh + 2 < order.length) html += `<div class="card pchap locked"><b>🔒 ${t("Chương {a}–{b}", { a: curCh + 3, b: order.length })}</b><br><small class="sub">${t("Mở dần khi bạn đi tiếp.")}</small></div>`;
  app().innerHTML = html + "</div>";
  $("#bk").onclick = goHome;
  $("#p-shop").onclick = () => { setShopBack(pathScreen); shopScreen(); };
  app().querySelectorAll(".pnode").forEach((b) => (b.onclick = () => {
    const n = +b.dataset.n;
    playable(s, n) ? startLevel(n) : toast(t("Qua level trước để mở khóa"));
  }));
  if ($("#skip")) $("#skip").onclick = () => startSkip(+$("#skip").dataset.ch);
  const c = app().querySelector(".pnode.cur");
  if (c && c.scrollIntoView) c.scrollIntoView({ block: "center" });
}

export function startLevel(n) {
  const s = store.save;
  if (!playable(s, n)) return pathScreen();
  const info = levelInfo(s, n);
  if (info.boss) return bossBattle(info.w, pathScreen, { onEnd: (won, shields) => levelDone(n, { won, shields }) });
  const items = levelItems(s, n);
  const adapt = (idx, scores, list) => {
    // Câu "thông minh" (thẻ ôn / lỗi gần nhất) giữ nguyên, chỉ các câu của chương được đổi độ khó
    const keep = list.map((x, k) => (x.smart ? [k, x] : null)).filter(Boolean);
    const d = adaptTail(list, idx, scores, info.tier);
    for (const [k, x] of keep) list[k] = x;
    if (d) toast(d === "up" ? t("⬆️ Đang ổn! Mo nâng độ khó") : t("⬇️ Mo hạ độ khó cho dễ thở"));
  };
  play({ items, adapt, mode: "level", onExit: pathScreen, onFinish: (scores) => {
    const by = scoresByCat(items, scores);
    for (const c in by) recordSkill(c, avg(by[c]));
    levelDone(n, { avg: avg(scores) });
  } });
}
function levelDone(n, res) {
  const s = store.save, info = levelInfo(s, n), r = finishLevel(s, n, res);
  streak(); persist(s); header();
  track("level", { n, stars: r.stars, first: r.first });
  if (r.stars >= 1) celebrate();
  if (r.chest) announce(`🎁 ${t("Mở rương: +{x} XP", { x: r.chest.xp })}${r.chest.freeze ? " · ❄️ " + t("+1 lượt đóng băng chuỗi") : ""}`, "gold");
  const N = totalLevels(s), next = n + 1;
  const title = r.stars === 3 ? t("Hoàn hảo! 🎉") : r.stars ? t("Qua level {n}!", { n }) : info.boss ? t("Boss thắng lần này…") : t("Chưa qua, thử lại nhé 💪");
  app().innerHTML = `<div class="card presult" style="text-align:center"><h2>${title}</h2>
    <div class="bigstars" aria-label="${t("{n}/3 sao", { n: r.stars })}">${[1, 2, 3].map((k) => `<span class="${k <= r.stars ? "on" : ""}" style="--d:${k}">★</span>`).join("")}</div>
    ${info.boss ? "" : `<div class="score ${r.stars >= 2 ? "good" : r.stars ? "mid" : "low"}">${res.avg}/100</div>`}
    ${moHTML(info.boss ? (r.stars ? moLine(95) : moLine(40)) : moLine(res.avg))}
    <p class="sub">+${r.xp} XP${r.coins ? ` · +${r.coins} 🪙` : ""}${r.chest ? ` · 🎁 ${t("rương +{x} XP", { x: r.chest.xp })}` : ""}${r.stars > r.prev && r.prev ? ` · ${t("kỷ lục mới!")}` : ""}</p>
    ${r.stars ? "" : `<p class="sub">${info.boss ? t("Đọc chậm, rõ từng âm rồi thử lại nhé.") : t("Cần trung bình từ {p} điểm để qua level.", { p: PASS })}</p>`}
    <div class="row">${r.stars && next <= N ? `<button id="pnext">${`Level ${next}`} →</button>` : ""}<button class="ghost" id="pagain">🔁 ${t("Chơi lại")}</button><button class="ghost" id="pmap">🗺️ ${t("Đường đi")}</button></div></div>`;
  if ($("#pnext")) $("#pnext").onclick = () => startLevel(next);
  $("#pagain").onclick = () => startLevel(n);
  $("#pmap").onclick = pathScreen;
}
function startSkip(ch) {
  const s = store.save, items = skipItems(s, ch), w = levelInfo(s, ch * CH_LEN + 1).w;
  play({ items, mode: "challenge", onExit: pathScreen, onFinish: (scores) => {
    const a = avg(scores), r = finishSkip(s, ch, a);
    if (r.passed) recordSkill(w.cat, a);
    s.xp += r.xp; streak(); persist(s); header();
    if (r.passed) celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>${r.passed ? "⏩ " + t("Nhảy cóc thành công!") : t("Chưa nhảy cóc được")}</h2>
      <div class="score ${r.passed ? "good" : "mid"}">${a}/100</div>${moHTML(moLine(a))}
      <p class="sub">+${r.xp} XP · ${r.passed ? t("Chương {w} đã được tính là qua. Bạn vẫn có thể quay lại chơi lấy sao.", { w: esc(w.title) }) : t("Cần trung bình từ 80 điểm. Cứ đi từng level, không bị trừ gì cả.")}</p>
      <div class="row"><button id="pmap">🗺️ ${t("Đường đi")}</button></div></div>`;
    $("#pmap").onclick = pathScreen;
  } });
}
