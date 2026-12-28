// Các màn hình: bản đồ, thế giới, kiểm tra đầu vào, hồ sơ, cơ sở nghiên cứu, cài đặt.
import { esc, starStr, dayStr, avg } from "../engine/util.js";
import { toStars } from "../engine/scoring.js";
import { WORLDS, PRIORITY, REAL, CAT_NAME, store, stagesOf, stageInfo, stars, complete, need, recommended, diagSummary, unlocked,
  recordSkill, stageItems, diagItems, weakItems, scoresByCat,
  snapshot, series, progressSince, bestProgress, daysSinceDiag, RETEST_DAYS, tierFor, masteryOf } from "../engine/game.js";
import { challengeReady, challengeItems, finishChallenge, adaptTail } from "../engine/levels.js";
import { persist, exportText, parseImport, wipe, defaultSave, flush } from "../engine/storage.js";
import { azure } from "./azure-client.js";
import { local, MODEL_MB } from "./local-model.js";
import { SR, useAz, canSpeak, speak } from "./audio.js";
import { inAppHTML, bindInApp } from "./inapp.js";
import { feedbackScreen, inviteFeedback } from "./feedback.js";
import { $, app, toast, header, nav, applyLook, downloadBlob } from "./dom.js";
import { play, RENDER, setMode } from "./play.js";
import { buildSession, dueQuota, twisterOfWeek, warmupItems, errDrill, topErrors, DRILL_MIN } from "../engine/session.js";
import { weekReport, showWeekCard, lastWeekEnd } from "../engine/report.js";
import { WEEK_LINES, weekMood, LEVELUP_LINES, LEVELFAIL_LINES } from "../data/humor.js";
import { makeIcs } from "../engine/ics.js";
import { ACCIDENTS } from "../data/worlds.js";
import { PERSONAS } from "../data/humor.js";
import { track, streak, announce } from "./rewards.js";
import { speedMode, survivalMode, bossBattle } from "./modes.js";
import { celebrate, moHTML, moLine, moGreeting } from "./fx.js";
import { shareCard, shareTwister, shareWeek } from "./share.js";
import { pilotCardHTML, bindPilot } from "./pilot-ui.js";
import { t, gloss, LANG, LANGS, L1, l1FromNav } from "../i18n/index.js";
import { PROFILES } from "../data/profiles.js";
import { questText } from "../engine/quests.js";
import { errName } from "../engine/analyze.js";
import { needsOnboarding, renderOnboarding, markOnboarded } from "./onboarding.js";
import { BOSSES } from "../engine/modes.js";
import { ensureQuests } from "../engine/quests.js";
import { dayProgress, setting } from "../engine/events.js";
import { BADGES } from "../engine/achievements.js";
import { azureUsed } from "../engine/scorer.js";
import { progressTile, historyTable } from "./charts.js";
import { FOCUS, PHONES, mouthSVG, phoneCaption } from "./mouth.js";
import { dueItems, countDue, itemKey, PASS } from "../engine/srs.js";
import { pathCardHTML, bindPathCard, setPathHome, pathScreen, startLevel } from "./path.js";
import { currentLevel, totalLevels } from "../engine/path.js";
import { TOPIC_IDS, TOPIC_ICON, TOPIC_SET, topicName, topicOf, topicItems, canSay, sayCount, pickTopic } from "../engine/topics.js";
import { activeDays, isComeback, COMEBACK_SIZE } from "../engine/habit.js";
import { USAGE_GROUPS, usageItems, usageRight, pickUsage } from "../engine/usage.js";
import { fixedWords } from "../engine/fix.js";
import { renderDiary, inviteDiary } from "./voice-diary.js";
import { leagueResultHTML, leagueTileHTML, bindLeagueCard } from "./league.js";

// Việc hôm nay: mục tiêu phút + 3 nhiệm vụ, nằm ngay dưới nút chính. Bấm một nhiệm vụ là vào đúng chỗ để làm nó.
function todayHTML() {
  const weak = [...REAL].sort((a, b) => need(b) - need(a))[0].cat;
  const q = ensureQuests(store.save, dayStr(Date.now()), weak);
  const g = dayProgress(store.save);
  const pct = Math.min(100, Math.round((g.secs / g.goalSecs) * 100));
  const mins = Math.floor(g.secs / 60);
  return `<div class="today">
    <div class="goal"><span>🎯 ${t("Mục tiêu {n} phút", { n: g.goalSecs / 60 })}</span><div class="track"><i style="width:${pct}%;background:${g.hit ? "var(--ok)" : "var(--pri)"}"></i></div><b>${g.hit ? "✅" : `${mins}/${g.goalSecs / 60}′`}</b></div>
    <ul class="quests">${q.list.map((it, k) => `<li class="${it.done ? "qdone" : ""}"><button type="button" class="qgo" data-q="${k}" ${it.done ? "disabled" : ""}><span>${it.done ? "✅" : "⬜"} ${esc(questText(it))}</span><small>${it.prog}/${it.goal}${it.done ? "" : " ›"}</small></button></li>`).join("")}</ul>
    <div class="sub" style="margin:0">${q.bonus ? t("🎁 Đã nhận thưởng hoàn thành cả 3 nhiệm vụ") : t("Xong cả 3 nhiệm vụ: thưởng thêm 50 XP")}${store.save.freeze ? ` · 🧊 ${t("{n} đóng băng", { n: store.save.freeze })}` : ""}${activeDays(store.save) ? ` · 📆 ${t("đã luyện {n} ngày", { n: activeDays(store.save) })}` : ""}</div></div>`;
}
function startQuest(it) {
  const open = (cat) => { const i = WORLDS.findIndex((w) => w.cat === cat); return i >= 0 && unlocked(i) ? i : 0; };
  const weak = recommended()[0];
  const go = { speed: () => speedMode(home), survival: () => survivalMode(home), review: startReview,
    level: () => (currentLevel(store.save) > totalLevels(store.save) ? pathScreen() : startLevel(currentLevel(store.save))),
    weak: () => worldScreen(open(it.cat)),
    stage: () => worldScreen(open((WORLDS.find((w) => w.id === weak) || WORLDS[0]).cat)) }[it.id];
  (go || startQuick)(); // trả lời đúng, đọc câu, ghi âm so sánh: làm được ngay trong "Luyện 5 phút"
}
// 📈 Báo cáo tuần: dùng cho thẻ đầu tuần trên bản đồ và nút trong Hồ sơ
function weekHTML(r, title) {
  const fmt = (d) => { const [, m, dd] = d.split("-"); return `${+dd}/${+m}`; };
  const cmp = (a, b) => (b == null || a === b ? "" : a > b ? `<span class="dl up"> ▲${a - b}</span>` : `<span class="dl down"> ▼${b - a}</span>`);
  const mo = WEEK_LINES[setting(store.save, "mo")] || WEEK_LINES.hien;
  return `<div class="card week"><div class="trow"><b>📈 ${title}</b><span class="sub">${fmt(r.from)} – ${fmt(r.to)}</span></div>
    <div class="wgrid"><div><b>${r.days}/7${cmp(r.days, r.prev.days)}</b><small>${t("ngày luyện")}</small></div>
      <div><b>${r.mins}′${cmp(r.mins, r.prev.mins)}</b><small>${t("phút luyện")}</small></div>
      <div><b>${r.answers}</b><small>${t("câu đã làm")}${r.acc != null ? ` · ${t("{n}% đúng", { n: r.acc })}` : ""}</small></div>
      <div><b>${r.accidents} 🚑 · ${r.badges} 🏅</b><small>${t("tai nạn · huy hiệu mới")}</small></div></div>
    ${r.best ? `<p>🚀 ${t("Tiến bộ nhất: <b>{c}</b> +{n} điểm (nay {to})", { c: CAT_NAME[r.best.cat] || r.best.cat, n: r.best.delta, to: r.best.to })}</p>` : ""}
    ${moHTML(mo[weekMood(r.days)])}
    <div class="row" style="justify-content:flex-start"><button class="ghost" id="wshare">📤 ${t("Chia sẻ tuần này")}</button></div></div>`;
}
function bindWeek(r) {
  const b = $("#wshare");
  if (b) b.onclick = async () => { const x = await shareWeek(r); if (x === "downloaded") toast(t("Đã lưu ảnh tuần này vào máy")); };
}
// 🩺 Gợi ý luyện đúng lỗi hay mắc (khi một lỗi đã gặp từ DRILL_MIN lần)
function drillCard() {
  const top = topErrors(store.save, 1)[0];
  if (!top || top.total < DRILL_MIN) return "";
  // Nhóm có nhiều biến thể (TH → T, TH → D…): nói tổng của nhóm và lỗi gần nhất, không ghép số của nhóm vào tên một lỗi
  const msg = top.keyCount === top.total
    ? t("Mo thấy bạn hay mắc lỗi <b>{e}</b> ({n} lần).", { e: esc(errName(top.key)), n: top.total })
    : t("Mo thấy bạn hay mắc lỗi nhóm <b>{g}</b> ({n} lần), gần nhất là <b>{e}</b>.", { g: esc(CAT_NAME[top.cat] || top.cat), n: top.total, e: esc(errName(top.key)) });
  return `<div class="card drill"><div>🩺 ${msg}</div>
    <div class="row" style="justify-content:flex-start"><button class="ghost" id="go-drill">🎯 ${t("Luyện đúng lỗi của tôi")}</button></div></div>`;
}
// 🎮 Các trò chơi phụ, gom vào một lưới
function modesCard() {
  const tp = topicOf(store.save), b = store.save.best, { week } = twisterOfWeek(), tw = store.save.twist.week === week ? store.save.twist.best : 0;
  return `<div class="card modes"><b>🎮 ${t("Chế độ chơi nhanh")}</b>
    <div class="mgrid"><button class="mode wide" id="go-topic"><span>${TOPIC_ICON[tp]}</span><b>${t("Câu dùng ngay")} · ${topicName(tp)}</b><small>${t("nói được {n}/{m} câu", { n: sayCount(store.save, tp), m: topicItems(tp).length })}</small></button>
    <button class="mode wide" id="go-usage"><span>🛠️</span><b>${t("Sửa câu sai")}</b><small>${t("làm đúng {n}/{m} câu", { n: usageRight(store.save), m: usageItems().length })}</small></button>
    <button class="mode" id="go-speed"><span>⚡</span><b>${t("Tốc độ")}</b><small>${t("60 giây · kỷ lục {n}", { n: b.speed || 0 })}</small></button>
    <button class="mode" id="go-surv"><span>❤️</span><b>${t("Sinh tồn")}</b><small>${t("3 mạng · kỷ lục {n}", { n: b.survival || 0 })}</small></button>
    <button class="mode twist" id="go-twist"><span>🌀</span><b>${t("Líu lưỡi tuần này")}</b><small>${tw ? t("kỷ lục {n}", { n: tw }) : t("chưa thử")}</small></button>
    ${leagueTileHTML()}</div></div>`;
}
function worldCard(w, i, rec) {
  const ok = unlocked(i);
  const total = stagesOf(w).reduce((s, st) => s + stars(w.id, st), 0);
  const r = rec.indexOf(w.id);
  const sk = store.save.skill[w.cat];
  return `<div class="card world ${ok ? "" : "locked"}" data-i="${i}">
        <div class="ico">${ok ? w.icon : "🔒"}</div>
        <div class="meta"><b>${w.title}</b> <small>· ${w.level}</small> ${r >= 0 ? `<span class="badge">🎯 ${t("Ưu tiên #{n}", { n: r + 1 })}</span>` : ""}<br>
        <small>${w.sounds}${sk != null ? ` · ${t("kỹ năng {n}%", { n: sk })} · ${t("Thạo Bậc {m}/3", { m: masteryOf(store.save, w.cat) })}` : ""}</small></div>
        <div class="stars"><small>${total}/9 ★</small></div></div>`;
}
// Trang chính: MỘT nút chính (Luyện 5 phút), việc hôm nay, đường chinh phục, trò phụ, rồi tới các thế giới (còn khóa thì gập lại)
export function home() {
  nav("home");
  const rec = recommended();
  const due = countDue(store.save);
  const onboard = needsOnboarding(), back = isComeback(store.save);
  const open = WORLDS.map((w, i) => [w, i]).filter(([, i]) => unlocked(i)), shut = WORLDS.map((w, i) => [w, i]).filter(([, i]) => !unlocked(i));
  app().innerHTML = inAppHTML() + (onboard ? `<div id="ob"></div>` : moHTML(moGreeting(), "greet")) + (onboard ? "" : (!store.save.diag ? `<div class="card hero"><h2>🩺 ${t("Bắt đầu bằng bài kiểm tra đầu vào")}</h2>
      <p>${L1 === "vi" ? t("{q} câu (khoảng 5 phút) để đo <b>lỗi phát âm thực tế của bạn</b> ở {n} nhóm lỗi người Việt hay mắc nhất. Game sẽ xếp lộ trình ưu tiên riêng cho bạn.", { q: REAL.length * 2, n: REAL.length }) : t("{q} câu (khoảng 5 phút) để đo <b>lỗi phát âm thực tế của bạn</b> ở {n} nhóm lỗi người học tiếng Anh hay mắc nhất. Game sẽ xếp lộ trình ưu tiên riêng cho bạn.", { q: REAL.length * 2, n: REAL.length })}</p>
      <button id="go-diag">${t("Kiểm tra ngay")}</button></div>`
    : `<div class="card hero main"><button class="big" id="go-quick">▶️ ${back ? t("Khởi động lại 2 phút") : t("Luyện 5 phút")}</button>
      <p class="sub" style="margin:8px 0 10px;text-align:center">${back ? t("{n} câu", { n: COMEBACK_SIZE }) : t("8 câu")}: ${due ? `<b>${t("{n} thẻ đến hạn", { n: dueQuota(due, back ? COMEBACK_SIZE : undefined) })}</b> · ` : ""}${TOPIC_ICON[topicOf(store.save)]} ${topicName(topicOf(store.save))} · ${t("điểm yếu của bạn · 1 tai nạn phát âm 🚑")}</p>
      ${todayHTML()}
      <div class="row" style="justify-content:flex-start;margin-top:8px"><button class="ghost small" id="go-review">📅 ${t("Ôn hôm nay")}${due ? ` · ${t("{n} thẻ", { n: Math.min(due, REVIEW_SIZE) })}` : ""}</button></div></div>`) +
      pathCardHTML() + leagueResultHTML() + (store.save.diag && showWeekCard(store.save) ? weekHTML(weekReport(store.save, lastWeekEnd()), t("Tuần trước của bạn")) : "") + drillCard()) +
    (daysSinceDiag() >= RETEST_DAYS && !back ? `<div class="card retest">🩺 ${t("Đã {n} ngày kể từ lần kiểm tra trước. <b>Kiểm tra lại</b> để xem bạn tiến bộ thế nào.", { n: daysSinceDiag() })}
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="go-retest">${t("Kiểm tra lại (5 phút)")}</button></div></div>` : "") +
    (onboard ? "" : modesCard()) +
    `<h2>${t("Bản đồ cấp độ")}</h2><p class="sub">${t("Thứ tự theo mức ảnh hưởng tới việc người nghe hiểu bạn (xem “Cơ sở”). Thế giới được đề xuất sẽ mở khóa sớm.")} <button class="link" id="go-res">${t("📚 Cơ sở")}</button></p>` +
    open.map(([w, i]) => worldCard(w, i, rec)).join("") +
    (shut.length ? `<details class="fold" id="shut"><summary>🔒 ${t("{n} thế giới chưa mở", { n: shut.length })}</summary>${shut.map(([w, i]) => worldCard(w, i, rec)).join("")}</details>` : "") +
    (canSpeak() ? "" : `<div class="warn">${t("Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome/Edge, hoặc bật Azure trong ⚙️ Cài đặt để được chấm tự động. Hiện tại bài kiểm tra chỉ dùng câu nghe và phần đọc chuyển sang tự đánh giá.")}</div>`);
  const g = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  bindInApp();
  g("#go-diag", startDiag);
  if (onboard) renderOnboarding($("#ob"), startDiag, home, 0, startWarmup); g("#go-retest", startDiag); g("#go-review", startReview); g("#go-quick", startQuick); g("#go-twist", startTwister); g("#go-topic", () => { topicScreen(); scrollTo(0, 0); }); g("#go-usage", () => { usageScreen(); scrollTo(0, 0); }); g("#go-drill", startDrill); g("#go-res", research); g("#go-speed", () => speedMode(home)); g("#go-surv", () => survivalMode(home));
  setPathHome(home); bindPathCard();
  app().querySelectorAll(".qgo").forEach((b) => (b.onclick = () => startQuest(store.save.quests.list[+b.dataset.q])));
  bindLeagueCard(home);
  if ($("#wshare")) bindWeek(weekReport(store.save, lastWeekEnd()));
  app().querySelectorAll(".world:not(.locked)").forEach((el) => (el.onclick = () => worldScreen(+el.dataset.i)));
  app().querySelectorAll(".world.locked").forEach((el) => (el.onclick = () => toast(WORLDS[+el.dataset.i].cat === "mix" ? t("Hoàn thành 5 thế giới để mở Boss") : t("Hoàn thành thế giới trước để mở khóa"))));
}
export function worldScreen(i) {
  const w = WORLDS[i];
  nav("home");
  app().innerHTML = `<button class="back" id="bk">← ${t("Bản đồ")}</button>
    <h2>${w.icon} ${w.title}</h2><p class="sub">${w.level} · ${w.sounds}${store.save.skill[w.cat] != null ? ` · ${t("Thạo Bậc {m}/3", { m: masteryOf(store.save, w.cat) })}` : ""}</p>
    ${levelCard(w)}
    <div class="tipbox evid">📚 <b>${t("Vì sao cần luyện:")}</b> ${w.evidence}</div>
    <div class="tipbox">💡 <b>${t("Mẹo phát âm:")}</b> ${w.tip}</div>
    ${(FOCUS[w.cat] || []).length ? `<div class="card"><b>👄 ${t("Khẩu hình các âm trọng tâm")}</b>
      <div class="mgallery">${FOCUS[w.cat].map((p) => `<figure class="mfig">${mouthSVG(p)}<figcaption><b>/${p}/</b> ${PHONES[p].name.replace(/^\/.+?\/ ?/, "")}<br><small>${phoneCaption(p)}</small></figcaption></figure>`).join("")}</div>
      <div class="sub mnote">${t("Sơ đồ đơn giản hóa: vòng vàng = chỗ lưỡi/môi chạm, mũi tên = đường hơi, sóng xanh = rung cổ họng.")}</div></div>` : ""}` +
    stagesOf(w).map((k) => { const s = stageInfo(k); return `<div class="card stage"><div><b>${s.icon} ${s.name}</b><br><small class="sub">${s.desc}</small></div>
      <div style="text-align:right"><div class="stars">${starStr(stars(w.id, k))}</div><button data-s="${k}">${t("Chơi")}</button></div></div>`; }).join("");
  const B = BOSSES[w.cat], beaten = store.save.boss[w.id], ready = complete(w);
  app().insertAdjacentHTML("beforeend", `<div class="card stage bosscard ${ready ? "" : "locked"}"><div><b>⚔️ ${t("Boss")}: ${B.icon} ${B.name}</b><br>
    <small class="sub">${ready ? (beaten ? t("Đã hạ ngày {d} · đánh lại để luyện thêm", { d: beaten.split("-").reverse().slice(0, 2).join("/") }) : t("Đọc câu để hạ boss. Thắng lần đầu +100 XP")) : t("Qua cả 3 màn (≥ 1 sao) để gặp boss")}</small></div>
    <div style="text-align:right">${beaten ? "🏆" : ""}<button id="boss" ${ready ? "" : "disabled"}>${ready ? t("Đánh") : "🔒"}</button></div></div>`);
  if (ready) $("#boss").onclick = () => bossBattle(w, () => worldScreen(i));
  $("#bk").onclick = home;
  if ($("#go-level")) $("#go-level").onclick = () => startChallenge(i);
  app().querySelectorAll("button[data-s]").forEach((b) => (b.onclick = () => startStage(i, b.dataset.s)));
}
// 🚀 Thử thách lên bậc: hiện khi điểm kỹ năng đã ổn ở bậc đang luyện (xem engine/levels.js)
function levelCard(w) {
  if (!challengeReady(store.save, w.cat)) return "";
  const T = tierFor(store.save, w.cat);
  return `<div class="card stage levelcard"><div>🚀 <b>${t("Sẵn sàng lên Bậc {n}!", { n: T })}</b><br><small class="sub">${t("6 câu đúng bậc {n}, cần trung bình từ 80 điểm.", { n: T })}</small></div>
    <div style="text-align:right"><button id="go-level">${t("Thử thách lên Bậc {n}", { n: T })}</button></div></div>`;
}
export function startChallenge(i) {
  const w = WORLDS[i], T = tierFor(store.save, w.cat);
  play({ items: challengeItems(w, T), mode: "challenge", onExit: () => worldScreen(i), onFinish: (scores) => {
    const sc = avg(scores), r = finishChallenge(store.save, w.cat, T, sc), mo = store.save.settings.mo === "hien" ? "hien" : "khia";
    persist(store.save); header();
    if (r.first) track("levelup", { cat: w.cat, tier: T });
    if (r.passed) celebrate();
    if (r.first) announce(`🧗 ${t("Lên bậc! {w}: Thạo Bậc {n}/3 +{x} XP", { w: w.title, n: T, x: r.gain })}`, "gold");
    const line = r.passed ? LEVELUP_LINES[mo][0] : LEVELFAIL_LINES[mo][0];
    app().innerHTML = `<div class="card" style="text-align:center"><h2>${r.passed ? t("Lên bậc thành công! 🎉") : t("Chưa lên bậc 💪")}</h2>
      <div class="score ${r.passed ? "good" : sc >= 55 ? "mid" : "low"}">${sc}/100</div>
      ${moHTML(r.passed ? line.replace("{n}", T).replace("{world}", esc(w.title)) : line)}
      <p class="sub">${r.passed ? t("Thạo Bậc {m}/3 · các màn của {w} giờ ra câu khó hơn.", { m: masteryOf(store.save, w.cat), w: esc(w.title) }) : t("Cần trung bình từ 80 điểm. Luyện thêm các màn rồi thử lại, không bị trừ gì cả.")}</p>
      <div class="row">${r.passed ? "" : `<button class="ghost" id="again">🔁 ${t("Thử lại")}</button>`}<button id="back">${t("Về thế giới")}</button></div></div>`;
    if ($("#again")) $("#again").onclick = () => startChallenge(i);
    $("#back").onclick = () => worldScreen(i);
  } });
}
export function startStage(i, kind) {
  const w = WORLDS[i], base = tierFor(store.save, w.cat);
  // Độ khó thích ứng: 2 câu tốt liên tiếp thì các câu còn lại khó lên một bậc, 2 câu kém thì dễ xuống (xem engine/levels.js)
  const adapt = (idx, scores, items) => {
    const d = adaptTail(items, idx, scores, base);
    if (d) toast(d === "up" ? t("⬆️ Đang ổn! Mo nâng độ khó") : t("⬇️ Mo hạ độ khó cho dễ thở"));
  };
  play({ items: stageItems(w, kind), adapt, onExit: () => worldScreen(i), onFinish: (scores) => {
    const sc = avg(scores);
    recordSkill(w.cat, sc);
    const st = toStars(sc), prev = stars(w.id, kind);
    const wasDone = complete(w);
    const gain = Math.round(sc / 10) + st * 10 + (st > prev ? (st - prev) * 20 : 0);
    store.save.prog[w.id] = store.save.prog[w.id] || {};
    if (st > prev) store.save.prog[w.id][kind] = st;
    store.save.xp += gain; streak(); persist(store.save); header();
    track("stage", { stars: st, w: w.id });
    if (st >= 1) celebrate();
    const msg = st === 3 ? t("Xuất sắc! 🎉") : st === 2 ? t("Rất tốt!") : st === 1 ? t("Qua màn!") : t("Chưa qua, luyện thêm nhé 💪");
    const nowDone = !wasDone && complete(w);
    app().innerHTML = `<div class="card" style="text-align:center"><h2>${msg}</h2>
      <div class="stars" style="font-size:44px">${starStr(st)}</div>
      <div class="score ${st >= 2 ? "good" : st ? "mid" : "low"}">${sc}/100</div>${moHTML(moLine(sc))}
      <p class="sub">+${gain} XP · ${t("kỹ năng")} ${CAT_NAME[w.cat] || t("tổng hợp")}: ${store.save.skill[w.cat] ?? "–"}%</p>
      ${nowDone ? `<p>🏁 ${t("Hoàn thành <b>{w}</b>! Thế giới tiếp theo đã mở.", { w: w.title })}</p>` : ""}
      <div class="row"><button class="ghost" id="again">🔁 ${t("Chơi lại")}</button><button id="back">${t("Về thế giới")}</button></div></div>`;
    $("#again").onclick = () => startStage(i, kind);
    $("#back").onclick = () => worldScreen(i);
  } });
}
export function startDiag() {
  nav("diag");
  app().innerHTML = `<button class="back" id="bk">← ${t("Bản đồ")}</button><div class="card"><h2>🩺 ${t("Bài kiểm tra đầu vào")}</h2>
    <p>${t("Bài gồm {q} câu, mỗi nhóm lỗi 2 câu: nghe phân biệt cặp từ, đọc từ để máy chấm, phân loại đuôi -ed/-s và tìm trọng âm.", { q: REAL.length * 2 })}</p>
    <p class="sub">${t("Hãy làm ở nơi yên tĩnh, đeo tai nghe nếu có. Đừng đoán: nếu không chắc, cứ chọn theo cảm nhận để kết quả phản ánh đúng trình độ của bạn.")}</p>
    <div class="row"><button id="start">${t("Bắt đầu")}</button></div></div>`;
  $("#bk").onclick = home;
  $("#start").onclick = () => play({ items: diagItems(canSpeak()), mode: "diag", onExit: home, onFinish: (scores, items) => {
    const by = scoresByCat(items, scores), first = !store.save.diag;
    for (const c in by) store.save.skill[c] = avg(by[c]);
    store.save.diag = dayStr(Date.now());
    snapshot();
    store.save.xp += 30; streak(); persist(store.save);
    track("diag");
    diagResult(first);
  } });
}
// Ngay sau bài kiểm tra: một kết luận ngắn và MỘT việc để làm tiếp; bảng số đầy đủ nằm sau nút "Xem chi tiết"
function diagResult(first) {
  const { focus, strong } = diagSummary();
  app().innerHTML = `<div class="card" id="dres"><h2 style="text-align:center">🩺 ${t("Xong! Mo hiểu bạn rồi")}</h2>
    ${focus.length ? `<p><b>${t("Nên sửa trước, vì dễ làm người nghe hiểu nhầm nhất:")}</b></p>${focus.map((w) => `<div class="dfoc"><span>${w.icon}</span><div><b>${CAT_NAME[w.cat]}</b><small>${w.sounds}</small></div></div>`).join("")}`
      : `<p>🎉 ${t("Bạn làm tốt ở mọi nhóm! Giờ luyện câu dài hơn để nói thật tự nhiên.")}</p>`}
    <button class="big" id="dgo">▶️ ${first ? t("Luyện 5 phút đầu tiên") : t("Luyện 5 phút")}</button>
    ${strong.length ? `<p>💪 ${t("Đã ổn: {l}", { l: strong.map((w) => CAT_NAME[w.cat]).join(" · ") })}</p>` : ""}
    <p class="sub">${t("Mỗi nhóm mới đo 2 câu nên đây là ước lượng; càng luyện càng chính xác.")}</p>
    <div class="row"><button class="ghost" id="dmore">📊 ${t("Xem chi tiết")}</button><button class="ghost" id="back">${t("Về bản đồ")}</button></div></div>`;
  scrollTo(0, 0);
  $("#dgo").onclick = startQuick; $("#dmore").onclick = () => { profile(true); scrollTo(0, 0); }; $("#back").onclick = home;
}
// 🎮 Chơi thử 1 phút: 3 câu Tai nạn phát âm rồi mời làm bài kiểm tra
export function startWarmup() {
  play({ items: warmupItems(), mode: "warmup", onExit: home, onFinish: (scores) => {
    markOnboarded();
    const right = scores.filter((x) => x >= 75).length;
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🚑 ${t("{n}/3 tai nạn được phát hiện!", { n: right })}</h2>
      ${moHTML(right === 3 ? t("Tai thính ghê! Giờ thử xem miệng có thính như tai không 😏") : t("Thấy chưa, phát âm sai một chút là thành chuyện cười ngay 😆 Mo giúp bạn tìm đúng lỗi của mình nhé!"))}
      <p>${t("Làm <b>bài kiểm tra 5 phút</b> để Mo xếp lộ trình riêng cho bạn.")}</p>
      <div class="row"><button id="go-diag2">🩺 ${t("Kiểm tra ngay")}</button><button class="ghost" id="back">${t("Để sau")}</button></div></div>`;
    $("#go-diag2").onclick = startDiag; $("#back").onclick = home;
  } });
}
// ▶️ Luyện 5 phút: thẻ đến hạn + điểm yếu + 1 tai nạn phát âm
export function startQuick() {
  const back = isComeback(store.save), items = back ? buildSession(store.save, Date.now(), COMEBACK_SIZE) : buildSession(store.save);
  play({ items, mode: "quick", onExit: home, onFinish: (scores) => {
    const by = scoresByCat(items, scores);
    for (const c in by) recordSkill(c, avg(by[c]));
    const a = avg(scores), gain = 15 + Math.round(a / 4);
    store.save.xp += gain; streak(); persist(store.save); header();
    track("review");
    celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🏁 ${back ? t("Bạn đã quay lại rồi đó!") : t("Xong 5 phút!")}</h2>
      <div class="score ${a >= 75 ? "good" : a >= 55 ? "mid" : "low"}">${a}/100</div>${moHTML(moLine(a))}
      <p class="sub">+${gain} XP · ${t("{n} câu · câu sai sẽ quay lại ngày mai", { n: items.length })}</p>
      <div class="row"><button class="ghost" id="more">⚡ ${t("Thêm 60 giây Tốc độ?")}</button><button id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#more").onclick = () => speedMode(home); $("#back").onclick = home;
    inviteDiary(app().firstElementChild, () => { profile(); const d = $("#diary"); if (d) d.scrollIntoView(); }).then(() => { if (!$("#dinv") && $("#more")) inviteFeedback(app().firstElementChild, home); });
  } });
}
// 💬 Câu dùng ngay: chọn mục đích học, xem những câu mình đã nói được, luyện 5 câu
export function topicScreen() {
  nav("home");
  const id = topicOf(store.save), items = topicItems(id), n = sayCount(store.save, id);
  app().innerHTML = `<button class="back" id="bk">← ${t("Bản đồ")}</button><div class="card"><h2>💬 ${t("Câu dùng ngay")}</h2>
    <p class="sub">${t("Những câu bạn có thể nói ngay ngoài đời. Chọn đúng việc bạn cần; buổi Luyện 5 phút cũng lấy câu từ đây.")}</p>
    <div class="seg" role="radiogroup" aria-label="${t("Bạn học để làm gì?")}">${TOPIC_IDS.map((v) => `<label><input type="radio" name="topic" value="${v}" ${v === id ? "checked" : ""}> ${TOPIC_ICON[v]} ${topicName(v)}</label>`).join("")}</div>
    <p id="tpn"><b>${t("nói được {n}/{m} câu", { n, m: items.length })}</b></p><div class="progress"><i style="width:${(n / items.length) * 100}%"></i></div>
    <button class="big" id="tpgo">🎙️ ${t("Luyện {n} câu", { n: TOPIC_SET })}</button></div>
    <div class="card recap">${items.map((it) => `<button class="rcp" data-say="${esc(it.d[0])}"><span>🔊 <b>${esc(it.d[0])}</b>${gloss(it.d[1]) ? `<br><small>${esc(gloss(it.d[1]))}</small>` : ""}</span>${canSay(store.save, it) ? `<small class="w-ok">✓</small>` : ""}</button>`).join("")}</div>`;
  $("#bk").onclick = home; $("#tpgo").onclick = startTopic;
  app().querySelectorAll("input[name=topic]").forEach((r) => (r.onchange = () => { store.save.settings.topic = r.value; persist(store.save); topicScreen(); const c = app().querySelector("input[name=topic]:checked"); if (c) c.focus(); }));
  app().querySelectorAll(".rcp").forEach((b) => (b.onclick = () => speak(b.dataset.say, 0.8)));
}
function startTopic() {
  const id = topicOf(store.save), before = sayCount(store.save, id), items = pickTopic(store.save, TOPIC_SET, { fill: true });
  play({ items, mode: "topic", onExit: topicScreen, onFinish: (scores) => {
    const a = avg(scores), gain = 10 + Math.round(a / 5), n = sayCount(store.save, id);
    store.save.xp += gain; streak(); persist(store.save); header();
    if (n > before) celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>💬 ${n > before ? t("Thêm {n} câu bạn nói được!", { n: n - before }) : t("Xong lượt này!")}</h2>
      <div class="score good">${t("nói được {n}/{m} câu", { n, m: topicItems(id).length })}</div>
      <p class="sub">${TOPIC_ICON[id]} ${topicName(id)} · +${gain} XP</p>
      <div class="row"><button class="ghost" id="more">${t("Luyện tiếp")}</button><button id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#more").onclick = startTopic; $("#back").onclick = home;
  } });
}
// 🛠️ Sửa câu sai: lỗi dùng từ/ngữ pháp hay gặp. Danh sách chỉ hiện câu ĐÃ gặp (không lộ đáp án), kèm lý do để đọc lại
const USAGE_SET = 5;
const GROUP_NAME = { word: () => t("Dùng từ"), verb: () => t("Động từ"), prep: () => t("Giới từ"), noun: () => t("Danh từ và mạo từ") };
export function usageScreen() {
  nav("home");
  const items = usageItems(), n = usageRight(store.save), met = items.filter((it) => store.save.srs[itemKey(it)]);
  app().innerHTML = `<button class="back" id="bk">← ${t("Bản đồ")}</button><div class="card"><h2>🛠️ ${t("Sửa câu sai")}</h2>
    <p class="sub">${t("{n} lỗi dùng từ và ngữ pháp mà người học nhiều nước hay mắc. Chọn câu đúng, xem lý do, rồi đọc to.", { n: items.length })}</p>
    <p id="usn"><b>${t("làm đúng {n}/{m} câu", { n, m: items.length })}</b></p><div class="progress"><i style="width:${(n / items.length) * 100}%"></i></div>
    <button class="big" id="usgo">🛠️ ${t("Luyện {n} câu", { n: USAGE_SET })}</button></div>` +
    (met.length ? `<div class="card recap"><h3>📒 ${t("Câu bạn đã gặp")}</h3>${USAGE_GROUPS.map((g) => [g, met.filter((it) => it.w === g)]).filter(([, l]) => l.length).map(([g, l]) => `<p class="sub">${GROUP_NAME[g]()}</p>` +
      l.map((it) => `<button class="rcp" data-say="${esc(it.d[0])}"><span>🔊 <b>${esc(it.d[0])}</b><br><small>${esc(t(it.d[3]))}</small></span>${canSay(store.save, it) ? `<small class="w-ok">✓</small>` : ""}</button>`).join("")).join("")}</div>` : "");
  $("#bk").onclick = home; $("#usgo").onclick = startUsage;
  app().querySelectorAll(".rcp").forEach((b) => (b.onclick = () => speak(b.dataset.say, 0.8)));
}
function startUsage() {
  const before = usageRight(store.save), items = pickUsage(store.save, USAGE_SET, { fill: true });
  play({ items, mode: "usage", onExit: usageScreen, onFinish: (scores) => {
    const gain = 10 + Math.round(avg(scores) / 5), n = usageRight(store.save);
    store.save.xp += gain; streak(); persist(store.save); header();
    if (n > before) celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🛠️ ${n > before ? t("Thêm {n} câu bạn làm đúng!", { n: n - before }) : t("Xong lượt này!")}</h2>
      <div class="score good">${t("làm đúng {n}/{m} câu", { n, m: usageItems().length })}</div><p class="sub">+${gain} XP</p>
      <div class="row"><button class="ghost" id="more">${t("Luyện tiếp")}</button><button id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#more").onclick = startUsage; $("#back").onclick = home;
  } });
}
// 🌀 Thử thách líu lưỡi tuần này: đọc 1 câu, lưu kỷ lục tuần, chia sẻ thách bạn bè
export function startTwister() {
  const { week, item } = twisterOfWeek();
  setMode("twister");
  nav("home");
  app().innerHTML = `<button class="back" id="bk">← ${t("Bản đồ")}</button><p class="sub" style="text-align:center">🌀 ${t("Thử thách líu lưỡi tuần {w} · đọc thật nhanh và rõ!", { w: week.slice(-3) })}</p><div class="card" id="card"></div>`;
  $("#bk").onclick = home;
  const t0 = performance.now();
  RENDER.sent(item, $("#card"), (score) => {
    track("time", { secs: Math.round((performance.now() - t0) / 1000) });
    const prev = store.save.twist.week === week ? store.save.twist.best : 0;
    track("twister", { score, week });
    store.save.xp += 10 + Math.round(score / 10); streak(); persist(store.save); header();
    if (score > prev) celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🌀 ${score > prev ? t("Kỷ lục mới!") : t("Hoàn thành!")}</h2>
      <div class="sent" style="font-size:18px">${esc(item.d[0])}</div>
      <div class="score ${score >= 75 ? "good" : score >= 55 ? "mid" : "low"}">${score}/100</div>${moHTML(moLine(score))}
      <p class="sub">${t("Kỷ lục tuần này: {n}", { n: Math.max(prev, score) })}</p>
      <div class="row"><button id="tshare">📤 ${t("Thách bạn bè")}</button><button class="ghost" id="again">🔁 ${t("Thử lại")}</button><button class="ghost" id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#tshare").onclick = async () => { const r = await shareTwister(item.d[0], Math.max(prev, score)); if (r === "downloaded") toast(t("Đã lưu ảnh thách đấu vào máy")); };
    $("#again").onclick = startTwister; $("#back").onclick = home;
  });
}
// 🩺 Luyện đúng lỗi của tôi: 8 câu từ thế giới của 2 lỗi máy ghi nhiều nhất
export function startDrill() {
  const items = errDrill(store.save);
  if (!items.length) { toast(t("Chưa có lỗi nào được ghi. Luyện đọc vài câu trước nhé!")); return; }
  play({ items, mode: "drill", onExit: home, onFinish: (scores) => {
    const by = scoresByCat(items, scores);
    for (const c in by) recordSkill(c, avg(by[c]));
    const a = avg(scores), gain = 15 + Math.round(a / 4);
    store.save.xp += gain; streak(); persist(store.save); header();
    if (a >= 75) celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🎯 ${t("Xong bài luyện lỗi!")}</h2>
      <div class="score ${a >= 75 ? "good" : a >= 55 ? "mid" : "low"}">${a}/100</div>${moHTML(moLine(a))}
      <p class="sub">+${gain} XP · ${t("{n} câu · câu sai sẽ quay lại ngày mai", { n: items.length })}</p>
      <div class="row"><button class="ghost" id="again">🔁 ${t("Luyện thêm")}</button><button id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#again").onclick = startDrill; $("#back").onclick = home;
  } });
}
export function weekScreen() {
  nav("prof");
  const r = weekReport(store.save);
  app().innerHTML = `<button class="back" id="bk">← ${t("Hồ sơ")}</button>` + weekHTML(r, t("7 ngày qua của bạn"));
  $("#bk").onclick = () => profile();
  bindWeek(r);
}
// Ôn hôm nay: thẻ đến hạn trước (tối đa 10); ít hơn 5 thẻ thì bù bằng câu của 2 nhóm yếu nhất
// Hiện số thẻ của MỘT lượt ôn, không phải cả đống nợ: con số lớn chỉ làm nản, mà bấm vào cũng chỉ ôn từng này
const REVIEW_SIZE = 10;
export function startReview() {
  const items = dueItems(store.save, Date.now(), REVIEW_SIZE);
  if (items.length < 5) {
    const have = new Set(items.map(itemKey));
    items.push(...weakItems().filter((it) => !have.has(itemKey(it))).slice(0, 8 - items.length));
  }
  play({ items, mode: "review", onExit: home, onFinish: (scores) => {
    const by = scoresByCat(items, scores);
    for (const c in by) recordSkill(c, avg(by[c]));
    const a = avg(scores), gain = 10 + Math.round(a / 5);
    const again = scores.filter((s) => s < PASS).length;
    store.save.xp += gain; streak(); persist(store.save); header();
    track("review");
    app().innerHTML = `<div class="card" style="text-align:center"><h2>📅 ${t("Ôn xong!")}</h2>
      <div class="score ${a >= 75 ? "good" : a >= 55 ? "mid" : "low"}">${a}/100</div>
      <p class="sub">+${gain} XP · ${t("{n} thẻ", { n: items.length })}</p>
      <p>${again ? `🔁 ${t("{n} thẻ chưa đạt sẽ quay lại <b>ngày mai</b>.", { n: again })}` : t("🎉 Tất cả đều đạt! Các thẻ sẽ giãn lịch ôn dần.")}</p>
      <div class="row"><button class="ghost" id="prof">${t("Xem hồ sơ")}</button><button id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#prof").onclick = () => profile(); $("#back").onclick = home;
  } });
}
export function profile(fromDiag) {
  nav("prof");
  if (!store.save.diag) {
    app().innerHTML = `<div class="card"><h2>📊 ${t("Hồ sơ phát âm")}</h2><p>${t("Bạn chưa làm bài kiểm tra đầu vào.")}</p><button id="d">${t("Kiểm tra ngay")}</button></div>`;
    $("#d").onclick = startDiag; return;
  }
  const rows = REAL.map((w) => ({ w, sk: store.save.skill[w.cat] ?? null })).sort((a, b) => need(b.w) - need(a.w));
  const errs = Object.entries(store.save.errs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const phRows = Object.entries(store.save.ph).filter(([, o]) => o.n >= 3).map(([p, o]) => [p, Math.round(o.sum / o.n), o.n]).sort((a, b) => a[1] - b[1]).slice(0, 8);
  const rec = recommended(), fixed = fixedWords(store.save);
  const best = bestProgress();
  const fmt = (d) => { const [, m, dd] = d.split("-"); return `${+dd}/${+m}`; };
  app().innerHTML = `<div class="card"><h2>📊 ${t("Hồ sơ phát âm")} ${fromDiag ? `– ${t("kết quả kiểm tra")}` : ""}</h2>
    <p class="sub">${t("Kiểm tra lần gần nhất: {d}. Điểm cập nhật mỗi khi bạn luyện; thẻ xếp theo mức cần ưu tiên = (100 − điểm) × mức ảnh hưởng.", { d: fmt(store.save.diag) })}</p>
    ${best ? `<p class="best">📈 ${t("Tiến bộ nhiều nhất: <b>{c}</b> +{n} điểm kể từ {d}", { c: CAT_NAME[best.cat], n: best.delta, d: fmt(best.fromDay) })}</p>` : ""}
    <div class="tiles">${rows.map(({ w }) => progressTile(CAT_NAME[w.cat], w.icon, progressSince(w.cat), series(w.cat))).join("")}</div>
    <details class="tbl"><summary>${t("Xem bảng số liệu theo ngày")}</summary>${historyTable(store.save.hist, rows.map(({ w }) => w.cat), CAT_NAME)}</details>
    </div>
    <div class="card" id="diary"></div>
    ${phRows.length ? `<div class="card"><h3>🔬 ${t("Âm vị yếu nhất (chấm từng âm)")}</h3><p class="sub">${t("Điểm trung bình của từng âm qua các lần đọc. Chỉ tính âm đã đọc ít nhất 3 lần.")}</p>
      ${phRows.map(([p, v, n]) => `<div class="bar"><span>/${esc(p)}/ <small class="sub">${t("{n} lần", { n })}</small></span><div class="track"><i style="width:${v}%;background:${v >= 80 ? "var(--ok)" : v >= 60 ? "var(--gold)" : "var(--bad)"}"></i></div><b>${v}</b></div>`).join("")}</div>` : ""}
    <div class="card"><h3>🏅 ${t("Huy hiệu")} <small class="sub">${Object.keys(store.save.badges).length}/${BADGES.length}</small></h3>
      <div class="badges">${[...BADGES].sort((a, b) => !!store.save.badges[b.id] - !!store.save.badges[a.id]).map((b) => { const got = store.save.badges[b.id];
        return `<div class="bdg ${got ? "got" : ""}" title="${esc(b.desc)}"><span>${got ? b.icon : "🔒"}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`; }).join("")}</div>
      <p class="sub" style="margin-top:8px">${t("Kỷ lục: ⚡ Tốc độ {a} điểm · ❤️ Sinh tồn {b} câu", { a: store.save.best.speed || 0, b: store.save.best.survival || 0 })}</p>
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="share">📤 ${t("Chia sẻ thành tích")}</button><button class="ghost" id="week">📈 ${t("Tuần này")}</button></div></div>
    <details class="card fold"><summary>📒 ${t("Sổ tai nạn")} <small class="sub">${Object.keys(store.save.accidents).length}/${ACCIDENTS.length}</small></summary>
      <p class="sub">${t("Mỗi lần gặp một “tai nạn phát âm” (trong Luyện 5 phút hoặc khi đọc), thẻ sẽ được mở ở đây.")}</p>
      <div class="accbook">${ACCIDENTS.map((a) => store.save.accidents[a.id]
        ? `<div class="accpage got" title="${esc(a.say)} → ${esc(a.wrong)}"><span>${a.emoji}</span><b>${esc(a.pair[0])} → ${esc(a.pair[1])}</b><small>${esc(t(a.badVi))}</small></div>`
        : `<div class="accpage"><span>❔</span><b>???</b><small>${esc(CAT_NAME[a.cat])}</small></div>`).join("")}</div></details>
    ${fixed.length ? `<div class="card" id="fixed"><h3>🌱 ${t("Từ từng đọc sai, nay đã nhớ")} <small class="sub">${fixed.length}</small></h3>
      <p>${fixed.slice(0, 12).map((x) => `<b class="w-ok">✓ ${esc(x)}</b>`).join(" &nbsp; ")}${fixed.length > 12 ? " …" : ""}</p><p class="sub" style="margin:0">${t("Chỉ tính từ vẫn đọc đúng khi ôn lại sau nhiều ngày.")}</p></div>` : ""}
    <div class="card"><h3>🩺 ${t("Lỗi máy phát hiện nhiều nhất")}</h3>${errs.length ? errs.map(([k, n]) => `<div class="stage"><span>${esc(errName(k))}</span><b>${t("{n} lần", { n })}</b></div>`).join("")
      : `<p class="sub">${t("Chưa có dữ liệu. Các lỗi sẽ được ghi lại khi bạn luyện đọc.")}</p>`}
      ${errs.length ? `<div class="row" style="justify-content:flex-start"><button class="ghost" id="go-drill">🎯 ${t("Luyện đúng lỗi của tôi")}</button></div>` : ""}</div>
    <div class="card"><h3>🎯 ${t("Đề xuất")}</h3>${rec.length ? rec.map((id, k) => { const w = WORLDS.find((x) => x.id === id);
      return `<div class="stage"><span>${k + 1}. ${w.icon} <b>${w.title}</b> <small class="sub">${w.level}</small></span><button data-w="${WORLDS.indexOf(w)}">${t("Luyện")}</button></div>`; }).join("") : `<p>${t("Bạn đã hoàn thành tất cả. Hãy thử Boss!")}</p>`}
      <div class="row"><button class="ghost" id="re">🔁 ${t("Kiểm tra lại")}</button><button id="map">${t("Về bản đồ")}</button></div></div>`;
  app().querySelectorAll("button[data-w]").forEach((b) => (b.onclick = () => worldScreen(+b.dataset.w)));
  renderDiary($("#diary"));
  $("#re").onclick = startDiag; $("#map").onclick = home; $("#week").onclick = weekScreen;
  if ($("#go-drill")) $("#go-drill").onclick = startDrill;
  $("#share").onclick = async () => { const r = await shareCard(); if (r === "downloaded") toast(t("Đã lưu ảnh thành tích vào máy")); };
}
const SRC_VI = [
  ["https://www.researchgate.net/publication/29753057", "Difficulties for Vietnamese when pronouncing English: Final consonants"],
  ["https://www.researchgate.net/publication/386332761", "English pronunciation problems among Vietnamese learners: an empirical study"],
  ["https://www.academia.edu/31932060", "Influence of Vietnamese pronunciation on English final consonants"],
  ["https://www.researchgate.net/publication/366187719", "Common mistakes in pronouncing English consonant clusters (Vietnamese learners)"],
  ["https://www.researchgate.net/publication/396040388", "Problems in the pronunciation of English consonant clusters (English-majored students)"],
  ["https://www.researchgate.net/publication/305722396", "Pronunciation of /ð/ and /θ/ by adult Vietnamese EFL learners"],
  ["https://www.researchgate.net/publication/352245663", "The problem of pronouncing the English th sounds of Vietnamese learners"],
  ["https://www.researchgate.net/publication/277126864", "Mistake or Vietnamese English"],
  ["https://patrickhayeck.wordpress.com/resources/common-pronunciation-problems/vietnamese-pronunciation-problems/", "Vietnamese pronunciation problems (classroom notes)"]
];
const SRC_INTL = [
  [null, "Jenkins, J. (2000). The Phonology of English as an International Language. Oxford University Press (Lingua Franca Core)"],
  [null, "Munro, M. J. & Derwing, T. M. (2006). The functional load principle in ESL pronunciation instruction. System, 34(4)"],
  [null, "Field, J. (2005). Intelligibility and the listener: the role of lexical stress. TESOL Quarterly, 39(3)"],
  [null, "Swan, M. & Smith, B. (2001). Learner English: A teacher's guide to interference and other problems. Cambridge University Press"],
  [null, "Brown, A. (1991). Functional load and the teaching of pronunciation. In Teaching English Pronunciation: A Book of Readings"]
];
const SRC_ALL = [
  ["https://www.frontiersin.org/articles/10.3389/fcomm.2021.627378", "Sewell (2021): Functional load in L2 pronunciation"],
  ["https://iastate.pressbooks.pub/teachingpronunciation/chapter/chapter-2-pronunciation-in-language-teaching/", "Levis: Pronunciation in language teaching"]
];
export function research() {
  nav("res");
  const vi = L1 === "vi";
  app().innerHTML = `<button class="back" id="bk">← ${t("Bản đồ")}</button><div class="card"><h2>📚 ${t("Cơ sở xây dựng cấp độ")}</h2>
    <p class="sub">${t("Hồ sơ đang dùng: <b>{p}</b> (đổi trong ⚙️ Cài đặt).", { p: t(PROFILES[L1].name) })}</p>
    <p>${vi ? t("Các cấp độ được xếp theo hai tiêu chí: <b>(1)</b> mức bằng chứng nghiên cứu rằng người Việt hay mắc lỗi đó, và <b>(2)</b> mức lỗi đó làm người nghe khó hiểu, dựa trên lý thuyết <i>tải chức năng</i>. Theo Munro & Derwing (2006), tập trung vào lỗi tải cao giúp người nghe hiểu bạn tốt hơn.")
      : t("Với người học quốc tế, các cấp độ được xếp theo <b>Lingua Franca Core</b> (Jenkins 2000): những âm thật sự cần để người nghe ở mọi nước hiểu bạn, kết hợp lý thuyết <i>tải chức năng</i> (Munro & Derwing 2006). Không cần nói giống người bản xứ, chỉ cần dễ hiểu.")}</p>
    <p class="sub">${vi ? t("Lưu ý: phần lớn nghiên cứu về người Việt có mẫu nhỏ. Vì vậy game dùng thêm bài kiểm tra đầu vào để đo lỗi thực tế của chính bạn.")
      : t("Mỗi tiếng mẹ đẻ có lỗi riêng, nên game dùng bài kiểm tra đầu vào để đo lỗi thực tế của chính bạn rồi mới xếp lộ trình.")}</p></div>` +
    REAL.map((w) => `<div class="card"><b>${w.icon} ${w.title}</b> <small class="sub">${w.level} · ${t("mức ưu tiên {n}%", { n: Math.round(PRIORITY[w.cat] * 100) })}</small><p style="margin:6px 0 0">${w.evidence}</p></div>`).join("") +
    `<div class="card"><h3>${t("Nguồn chính")}</h3><ul class="src">${[...(vi ? SRC_VI : SRC_INTL), ...SRC_ALL].map(([u, n]) =>
      `<li>${u ? `<a href="${u}" target="_blank" rel="noopener">${n}</a>` : n}</li>`).join("")}</ul></div>`;
  $("#bk").onclick = home; scrollTo(0, 0);
}

export function settings(msg) {
  nav("set");
  const c = azure.cfg;
  const goal = setting(store.save, "goal");
  app().innerHTML = `<div class="card"><h2>⚙️ ${t("Cài đặt")}</h2>
    <b>🌐 ${t("Ngôn ngữ")}${LANG === "en" ? "" : " · Language"}</b>
    <div class="seg">${Object.entries(LANGS).map(([v, n]) => `<label><input type="radio" name="lang" value="${v}" ${LANG === v ? "checked" : ""}> ${n}</label>`).join("")}</div>
    <b>🗺️ ${t("Tiếng mẹ đẻ của bạn")}</b>
    <div class="seg">${Object.entries(PROFILES).map(([v, p]) => `<label><input type="radio" name="l1" value="${v}" ${L1 === v ? "checked" : ""}> ${t(p.name)}</label>`).join("")}</div>
    <p class="sub">${t("Mỗi tiếng mẹ đẻ có lỗi phát âm riêng. Hồ sơ quyết định thứ tự ưu tiên các thế giới và phần “Vì sao cần luyện”.")}</p>
    <b>🎯 ${t("Mục tiêu mỗi ngày")}</b>
    <div class="seg" id="goalseg">${[3, 5, 10, 15].map((m) => `<label><input type="radio" name="goal" value="${m}" ${m === goal ? "checked" : ""}> ${t("{n} phút", { n: m })}</label>`).join("")}</div>
    <p class="sub">${t("Luyện đều mỗi ngày một ít hiệu quả hơn luyện dồn một lần.")} <a href="${LANG === "vi" ? "guide.html" : "guide-en.html"}" style="color:var(--pri)">📖 ${t("Hướng dẫn cho học sinh & giáo viên")}</a></p>
    <label class="chk"><input type="checkbox" id="sfx" ${setting(store.save, "sfx") ? "checked" : ""}> 🔊 ${t("Âm thanh hiệu ứng")}</label>
    <label class="chk"><input type="checkbox" id="vib" ${setting(store.save, "vib") ? "checked" : ""}> 📳 ${t("Rung khi trả lời (điện thoại)")}</label>
    <b>🦜 ${t("Tính cách của Mo")}</b>
    <div class="seg">${Object.entries(PERSONAS).map(([v, t]) => `<label><input type="radio" name="mo" value="${v}" ${setting(store.save, "mo") === v ? "checked" : ""}> ${t}</label>`).join("")}</div>
    <b>⏰ ${t("Nhắc mình luyện mỗi ngày")}</b>
    <div class="row" style="justify-content:flex-start;align-items:center"><input type="time" id="rtime" value="${esc(setting(store.save, "remind"))}" aria-label="${t("Giờ nhắc")}"><button class="ghost" id="rics">📅 ${t("Thêm vào Lịch")}</button></div>
    <p class="sub">${t("Tải file lịch (.ics) rồi mở bằng app Lịch trên điện thoại: mỗi ngày đúng giờ, Mo sẽ “réo” bạn.")}</p>
    <b>🎨 ${t("Giao diện")}</b>
    <div class="seg">${[["auto", t("Theo máy")], ["light", t("☀️ Sáng")], ["dark", t("🌙 Tối")]].map(([v, t]) => `<label><input type="radio" name="theme" value="${v}" ${(store.save.settings.theme || "auto") === v ? "checked" : ""}> ${t}</label>`).join("")}</div>
    <div class="seg">${[["normal", t("Chữ thường")], ["large", t("🔎 Chữ lớn")]].map(([v, t]) => `<label><input type="radio" name="text" value="${v}" ${(store.save.settings.text || "normal") === v ? "checked" : ""}> ${t}</label>`).join("")}</div></div>
    <div class="card"><h2>🎙️ ${t("Chấm điểm")}</h2>
    <p>${t("Đang dùng:")} <b>${useAz() ? t("Azure Pronunciation Assessment (chấm từng âm vị)") : local.enabled() ? t("Mô hình trên máy (chấm từng âm vị)") : SR ? t("Nhận dạng giọng nói của trình duyệt") : t("Tự đánh giá")}</b></p>
    </div>
    ${localCardHTML()}
    <details class="card fold" id="azcard" ${c.on || msg ? "open" : ""}><summary>🔬 ${t("Nâng cao: chấm bằng Azure")}</summary>
    <label class="chk"><input type="checkbox" id="on" ${c.on ? "checked" : ""}> ${t("Dùng Azure để chấm phát âm")}</label>
    <div class="seg"><label><input type="radio" name="mode" value="token" ${c.mode === "token" ? "checked" : ""}> ${t("Token server (khuyên dùng)")}</label>
      <label><input type="radio" name="mode" value="key" ${c.mode === "key" ? "checked" : ""}> ${t("Nhập key trực tiếp")}</label></div>
    <div id="m-token" ${c.mode === "token" ? "" : "hidden"}><label>${t("URL token server")}<input id="turl" value="${esc(c.tokenUrl)}"></label>
      <p class="sub">${t("Chạy <code>node server.js</code> kèm biến môi trường <code>AZURE_SPEECH_KEY</code>, <code>AZURE_SPEECH_REGION</code>. Key được giữ trên server; trình duyệt chỉ nhận token sống 10 phút.")}</p></div>
    <div id="m-key" ${c.mode === "key" ? "" : "hidden"}>
      <div class="warn">${t("Key sẽ lưu trong trình duyệt này. Chỉ dùng trên máy cá nhân, KHÔNG dùng khi đưa game lên mạng cho người khác.")}</div>
      <label>${t("Key Azure Speech")}<input id="akey" type="password" autocomplete="off" value="${esc(c.key)}"></label>
      <label>${t("Region (ví dụ southeastasia, eastus)")}<input id="areg" value="${esc(c.region)}"></label></div>
    <label>${t("Giới hạn lượt chấm Azure mỗi ngày (kiểm soát chi phí)")}<input id="azl" type="number" min="0" max="500" value="${setting(store.save, "azLimit")}"></label>
    <p class="sub">${t("Hôm nay đã dùng {n} lượt. Chấm kết hợp: Azure chỉ dùng cho bài kiểm tra, Boss, nhóm lỗi còn yếu (dưới 60 điểm) và khi bạn bấm “🔬 Chấm kỹ”; còn lại dùng nhận dạng miễn phí của trình duyệt.", { n: azureUsed(store.save, dayStr(Date.now())) })}</p>
    <div class="row" style="justify-content:flex-start"><button id="sv">${t("Lưu")}</button><button class="ghost" id="ts">${t("Kiểm tra kết nối")}</button></div>
    <div class="heard" id="st" style="text-align:left">${msg ? esc(msg) : ""}</div>
    <h3>${t("Lấy key Azure")}</h3><ol class="src"><li>${t("Vào portal.azure.com → tạo tài nguyên <b>Speech</b> (gói Free F0 có hạn mức miễn phí hằng tháng).")}</li>
      <li>${t("Mở tài nguyên → <b>Keys and Endpoint</b> → chép <b>KEY 1</b> và <b>Location/Region</b>.")}</li>
      <li>${t("Chọn region gần bạn (ví dụ southeastasia) để giảm độ trễ.")}</li></ol></details>
    <div class="card"><button class="ghost" id="fbset">💬 ${t("Góp ý cho app")}</button></div>
    <div class="card"><h3>💾 ${t("Dữ liệu của bạn")}</h3>
      <p class="sub">${t("Tiến độ chỉ lưu trên thiết bị này. Hãy xuất file sao lưu nếu muốn chuyển sang máy khác.")}</p>
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="exp">⬇️ ${t("Xuất sao lưu")}</button>
        <label class="btn ghost" for="imp">⬆️ ${t("Nhập sao lưu")}</label><input type="file" id="imp" accept="application/json,.json" hidden>
        <button class="ghost danger" id="wipe">🗑️ ${t("Xóa dữ liệu")}</button></div>
      <div class="heard" id="dst" style="text-align:left"></div></div>
    ${pilotCardHTML()}
    <details class="card fold privacy"><summary>🔒 ${t("Quyền riêng tư")}</summary><ul class="src">
      <li>${t("<b>Tiến độ</b> (điểm, lịch ôn, huy hiệu) chỉ lưu trên thiết bị này. Không có tài khoản, không gửi lên máy chủ nào.")}</li>
      <li>${t("<b>Giọng đọc khi chấm bằng trình duyệt:</b> Chrome/Edge gửi âm thanh tới dịch vụ nhận dạng của Google/Microsoft để chuyển thành chữ, theo chính sách của trình duyệt.")}</li>
      <li>${t("<b>Giọng đọc khi chấm bằng Azure:</b> gửi tới Azure Speech để chấm rồi trả kết quả về; game không lưu bản ghi.")}</li>
      <li>${t("<b>Giọng đọc khi chấm trên máy:</b> xử lý ngay trong trình duyệt, không gửi đi đâu. Chỉ tệp mô hình được tải một lần từ Hugging Face.")}</li>
      <li>${t("<b>Ghi âm để so sánh</b> chỉ nằm trong bộ nhớ của trang, không gửi đi đâu, và bị xóa khi sang câu khác.")}</li>
      <li>${t("<b>Nghe mình tiến bộ:</b> chỉ khi bạn bấm ghi, bản đầu tiên và bản mới nhất được giữ trên máy này; xóa được trong Hồ sơ hoặc bằng 🗑️ Xóa dữ liệu.")}</li>
      <li>${t("Bấm <b>🗑️ Xóa dữ liệu</b> ở trên để xóa toàn bộ tiến độ trên máy.")}</li></ul></details>`;
  // Đổi ngôn ngữ / hồ sơ: lưu rồi tải lại trang (mọi chữ được dịch một lần khi tải)
  for (const k of ["lang", "l1"]) app().querySelectorAll(`input[name=${k}]`).forEach((r) => (r.onchange = async () => {
    store.save.settings[k] = r.value;
    if (k === "lang" && !store.save.settings.l1Chosen) store.save.settings.l1 = r.value === "vi" ? "vi" : ((g) => (g === "vi" ? "intl" : g))(l1FromNav(navigator.language));
    if (k === "l1") store.save.settings.l1Chosen = true;
    persist(store.save); await flush(); location.reload();
  }));
  $("#fbset").onclick = () => feedbackScreen(() => settings());
  app().querySelectorAll("input[name=mo]").forEach((r) => (r.onchange = () => {
    store.save.settings.mo = r.value; persist(store.save); toast(r.value === "khia" ? t("😏 Mo đã bật chế độ cà khịa. Chuẩn bị tinh thần nhé!") : t("😇 Mo sẽ dịu dàng hơn từ giờ."));
  }));
  $("#rics").onclick = () => {
    const time = $("#rtime").value || "20:00";
    store.save.settings.remind = time; persist(store.save);
    const url = location.href.replace(/[#?].*$/, "");
    downloadBlob(new Blob([makeIcs({ time, url })], { type: "text/calendar" }), LANG === "vi" ? "nhac-luyen-phat-am.ics" : "pronunciation-reminder.ics");
  };
  for (const k of ["theme", "text"]) app().querySelectorAll(`input[name=${k}]`).forEach((r) => (r.onchange = () => {
    store.save.settings[k] = r.value; persist(store.save); applyLook(store.save.settings);
  }));
  for (const k of ["sfx", "vib"]) $(`#${k}`).onchange = (e) => { store.save.settings[k] = e.target.checked; persist(store.save); };
  app().querySelectorAll("input[name=goal]").forEach((r) => (r.onchange = () => {
    store.save.settings.goal = +r.value; persist(store.save); toast(t("Mục tiêu mới: {n} phút mỗi ngày", { n: r.value }));
  }));
  app().querySelectorAll("input[name=mode]").forEach((r) => (r.onchange = () => { $("#m-token").hidden = r.value !== "token"; $("#m-key").hidden = r.value !== "key"; }));
  const read = () => ({ on: $("#on").checked, mode: app().querySelector("input[name=mode]:checked").value,
    tokenUrl: $("#turl").value.trim() || "api/speech-token", key: $("#akey").value.trim(), region: $("#areg").value.trim().toLowerCase() });
  $("#azl").onchange = (e) => { store.save.settings.azLimit = Math.max(0, Math.min(500, +e.target.value || 0)); persist(store.save); };
  $("#sv").onclick = () => { azure.set(read()); settings(t("Đã lưu.") + (azure.cfg.on && !azure.enabled() ? " " + t("Chưa đủ thông tin để bật Azure.") : "")); };
  $("#ts").onclick = async () => {
    azure.set(read()); $("#st").textContent = t("Đang kiểm tra...");
    try { $("#st").innerHTML = `<span class="w-ok">✅ ${esc(await azure.test())}</span>`; }
    catch (e) { $("#st").innerHTML = `<span class="err">❌ ${esc(e.message)}</span>`; }
  };
  bindPilot(() => settings());
  bindLocal();
  $("#exp").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([exportText(store.save)], { type: "application/json" }));
    a.download = `pronunciation-quest-${dayStr(Date.now())}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("#imp").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const s = parseImport(await f.text());
      if (!confirm(t("Thay tiến độ hiện tại bằng file sao lưu ({n} XP)?", { n: s.xp }))) return;
      store.save = s; persist(s); await flush(); header();
      $("#dst").innerHTML = `<span class="w-ok">✅ ${t("Đã nhập sao lưu: {n} XP", { n: s.xp })}</span>`;
    } catch (err) { $("#dst").innerHTML = `<span class="err">❌ ${esc(err.message)}</span>`; }
    e.target.value = "";
  };
  $("#wipe").onclick = async () => {
    if (!confirm(t("Xóa toàn bộ tiến độ trên thiết bị này? Không thể hoàn tác."))) return;
    await wipe(); store.save = defaultSave(); header();
    $("#dst").innerHTML = `<span class="w-ok">${t("Đã xóa dữ liệu.")}</span>`;
  };
}

// 🧠 Chấm từng âm ngay trên máy (ui/local-model.js): tải mô hình một lần, bật/tắt, xóa.
function localCardHTML() {
  if (!local.supported()) return `<div class="card" id="lcard"><h3>🧠 ${t("Chấm từng âm ngay trên máy")}</h3><p class="sub">${t("Trình duyệt này không chạy được bộ chấm trên máy.")}</p></div>`;
  const r = local.ready;
  return `<div class="card" id="lcard"><h3>🧠 ${t("Chấm từng âm ngay trên máy")} <small class="sub">(${t("thử nghiệm")})</small></h3>
    <p>${t("Tải một lần khoảng {n} MB (nên dùng Wi-Fi). Sau đó máy chấm từng âm, chỉ ra âm nào sai và nghe thành âm gì, không cần mạng, giọng không rời khỏi máy, không giới hạn lượt.", { n: MODEL_MB })}</p>
    <p class="sub">${t("Đã kiểm trên dữ liệu thật: với giọng người bản xứ chỉ khoảng 2% số từ bị báo nhầm; với người học, máy bắt được khoảng một nửa số âm mà giáo viên chấm là sai. Bắt tốt lỗi bỏ âm cuối, /θ/ thành /s/, /ð/ thành /z/, âm cuối hữu/vô thanh; kém hơn với nguyên âm. Hãy coi là gợi ý, không thay giáo viên.")}</p>
    ${r ? `<label class="chk"><input type="checkbox" id="lon" ${local.cfg.on ? "checked" : ""}> ${t("Dùng mô hình trên máy để chấm (thay nhận dạng của trình duyệt)")}</label>
      <p class="sub">${self.crossOriginIsolated ? t("Chế độ nhanh: chạy {n} luồng.", { n: local.threads() }) : t("Đang chạy 1 luồng (chậm hơn). Tải lại trang một lần để bật chế độ nhanh.")}</p>
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="ltry">⚡ ${t("Nạp thử")}</button><button class="ghost danger" id="ldel">🗑️ ${t("Xóa mô hình ({n} MB)", { n: MODEL_MB })}</button></div>`
    : `<div class="row" style="justify-content:flex-start"><button id="ldl">⬇️ ${t("Tải mô hình ({n} MB)", { n: MODEL_MB })}</button></div>`}
    <div class="heard" id="lst" style="text-align:left"></div></div>`;
}
let dlRun = null; // lượt tải mô hình đang chạy {ac, got, total}: vẫn tải tiếp khi người chơi sang màn khác
function bindLocal() {
  const st = $("#lst");
  if (!st) return;
  const dl = $("#ldl"), on = $("#lon"), del = $("#ldel"), tr = $("#ltry");
  const draw = () => {
    const pg = $("#lpg"), pt = $("#lpt");
    if (!pg || !dlRun || !dlRun.total) return;
    pg.value = Math.round((100 * dlRun.got) / dlRun.total);
    pt.textContent = t("Đã tải {a}/{b} MB", { a: Math.round(dlRun.got / 1e6), b: Math.round(dlRun.total / 1e6) });
  };
  const progress = () => {
    dl.disabled = true;
    st.innerHTML = `<progress id="lpg" max="100" value="0" style="width:100%"></progress><div id="lpt"></div><button class="ghost" id="lcx">${t("Hủy")}</button>`;
    $("#lcx").onclick = () => dlRun && dlRun.ac.abort();
    draw();
  };
  if (dl && dlRun) progress(); // quay lại Cài đặt giữa lúc tải: hiện tiếp tiến độ, không cho tải lần hai
  if (dl) dl.onclick = async () => {
    dlRun = { ac: new AbortController(), got: 0, total: 0 };
    progress();
    let err = "";
    try {
      await local.download((got, total) => { dlRun.got = got; dlRun.total = total; draw(); }, dlRun.ac.signal);
      toast(t("Đã tải xong mô hình. Từ giờ máy chấm từng âm ngay trên thiết bị."));
    } catch (e) { err = e.name === "AbortError" ? t("Đã hủy tải.") : e.message || String(e); }
    dlRun = null;
    // Chỉ vẽ lại khi còn ở Cài đặt: tải mất vài phút, người chơi thường đang luyện ở màn khác
    if (!$("#lcard")) { if (err) toast(`❌ ${err}`); return; }
    if (!err) return settings();
    $("#ldl").disabled = false;
    $("#lst").innerHTML = `<span class="err">❌ ${esc(err)}</span>`;
  };
  if (on) on.onchange = () => { local.set({ on: on.checked }); toast(on.checked ? t("Đã bật chấm trên máy") : t("Đã tắt chấm trên máy, dùng chấm của trình duyệt")); };
  if (tr) tr.onclick = async () => {
    st.textContent = t("Đang nạp mô hình chấm (lần đầu mất vài giây)...");
    const t0 = performance.now();
    try { await local.warm(); st.innerHTML = `<span class="w-ok">✅ ${t("Mô hình sẵn sàng ({s} giây).", { s: ((performance.now() - t0) / 1000).toFixed(1) })}</span>`; }
    catch (e) { st.innerHTML = `<span class="err">❌ ${esc(e.message || String(e))}</span>`; }
  };
  if (del) del.onclick = async () => {
    if (!confirm(t("Xóa mô hình khỏi máy? Muốn dùng lại sẽ phải tải lại {n} MB.", { n: MODEL_MB }))) return;
    await local.remove(); toast(t("Đã xóa mô hình")); settings();
  };
}
