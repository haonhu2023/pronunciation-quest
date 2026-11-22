// Các màn hình: bản đồ, thế giới, kiểm tra đầu vào, hồ sơ, cơ sở nghiên cứu, cài đặt.
import { esc, starStr, dayStr, avg } from "../engine/util.js";
import { toStars } from "../engine/scoring.js";
import { WORLDS, PRIORITY, REAL, CAT_NAME, store, stagesOf, stageInfo, stars, complete, need, recommended, unlocked,
  touchStreak, recordSkill, stageItems, diagItems, weakItems, scoresByCat,
  snapshot, series, progressSince, bestProgress, daysSinceDiag, RETEST_DAYS } from "../engine/game.js";
import { persist, exportText, parseImport, wipe, defaultSave, flush } from "../engine/storage.js";
import { azure } from "./azure-client.js";
import { SR, useAz, canSpeak } from "./audio.js";
import { $, app, toast, header, nav, applyLook, downloadBlob } from "./dom.js";
import { play, RENDER, setMode } from "./play.js";
import { buildSession, twisterOfWeek, warmupItems } from "../engine/session.js";
import { makeIcs } from "../engine/ics.js";
import { ACCIDENTS } from "../data/worlds.js";
import { PERSONAS } from "../data/humor.js";
import { track, streak } from "./rewards.js";
import { speedMode, survivalMode, bossBattle } from "./modes.js";
import { celebrate, moHTML, moLine, moGreeting } from "./fx.js";
import { shareCard, shareTwister } from "./share.js";
import { pilotCardHTML, bindPilot } from "./pilot-ui.js";
import { needsOnboarding, renderOnboarding, markOnboarded } from "./onboarding.js";
import { BOSSES } from "../engine/modes.js";
import { ensureQuests } from "../engine/quests.js";
import { dayProgress, setting, DEFAULT_SETTINGS } from "../engine/events.js";
import { BADGES } from "../engine/achievements.js";
import { azureUsed } from "../engine/scorer.js";
import { progressTile, historyTable } from "./charts.js";
import { FOCUS, PHONES, mouthSVG, phoneCaption } from "./mouth.js";
import { dueItems, countDue, itemKey, PASS } from "../engine/srs.js";

// Thẻ "Hôm nay": mục tiêu phút + 3 nhiệm vụ
function todayCard() {
  const weak = [...REAL].sort((a, b) => need(b) - need(a))[0].cat;
  const q = ensureQuests(store.save, dayStr(Date.now()), weak);
  const g = dayProgress(store.save);
  const pct = Math.min(100, Math.round((g.secs / g.goalSecs) * 100));
  const mins = Math.floor(g.secs / 60);
  return `<div class="card today"><div class="trow"><b>📋 Hôm nay</b><span class="sub">🧊 ${store.save.freeze || 0} đóng băng</span></div>
    <div class="goal"><span>🎯 Mục tiêu ${g.goalSecs / 60} phút</span><div class="track"><i style="width:${pct}%;background:${g.hit ? "var(--ok)" : "var(--pri)"}"></i></div><b>${g.hit ? "✅" : `${mins}/${g.goalSecs / 60}′`}</b></div>
    <ul class="quests">${q.list.map((it) => `<li class="${it.done ? "qdone" : ""}"><span>${it.done ? "✅" : "⬜"} ${esc(it.text)}</span><small>${it.prog}/${it.goal}</small></li>`).join("")}</ul>
    ${q.bonus ? `<div class="sub">🎁 Đã nhận thưởng hoàn thành cả 3 nhiệm vụ</div>` : `<div class="sub">Xong cả 3 nhiệm vụ: thưởng thêm 50 XP</div>`}</div>`;
}
// 🌀 Thử thách líu lưỡi tuần này
function twisterCard() {
  const { week, item } = twisterOfWeek();
  const best = store.save.twist.week === week ? store.save.twist.best : 0;
  return `<div class="card twist"><div class="trow"><b>🌀 Líu lưỡi tuần này</b><span class="sub">${best ? `kỷ lục ${best}` : "chưa thử"}</span></div>
    <div class="sent" style="font-size:19px">${esc(item.d[0])}</div>
    <div class="row" style="justify-content:flex-start"><button class="ghost" id="go-twist">${best ? "🔁 Phá kỷ lục" : "😏 Dám thử không?"}</button></div></div>`;
}
function modesCard() {
  const b = store.save.best;
  return `<div class="card modes"><b>🎮 Chế độ chơi nhanh</b>
    <div class="mgrid"><button class="mode" id="go-speed"><span>⚡</span><b>Tốc độ</b><small>60 giây · kỷ lục ${b.speed || 0}</small></button>
    <button class="mode" id="go-surv"><span>❤️</span><b>Sinh tồn</b><small>3 mạng · kỷ lục ${b.survival || 0}</small></button></div></div>`;
}
export function home() {
  nav("home");
  const rec = recommended();
  const due = countDue(store.save);
  const onboard = needsOnboarding();
  app().innerHTML = (onboard ? `<div id="ob"></div>` : moHTML(moGreeting(), "greet")) + (onboard ? "" : !store.save.diag ? `<div class="card hero"><h2>🩺 Bắt đầu bằng bài kiểm tra đầu vào</h2>
      <p>16 câu (khoảng 4 phút) để đo <b>lỗi phát âm thực tế của bạn</b> ở 8 nhóm lỗi người Việt hay mắc nhất. Game sẽ xếp lộ trình ưu tiên riêng cho bạn.</p>
      <button id="go-diag">Kiểm tra ngay</button></div>`
    : `<div class="card hero main"><button class="big" id="go-quick">▶️ Luyện 5 phút</button>
      <p class="sub" style="margin:8px 0 0;text-align:center">8 câu: ${due ? `<b>${due} thẻ đến hạn</b> · ` : ""}điểm yếu của bạn · 1 tai nạn phát âm 🚑</p>
      <p class="sub" style="margin:8px 0 0">🎯 Lộ trình: ${rec.length ? rec.map((id, k) => `${k + 1}. ${WORLDS.find((w) => w.id === id).title}`).join(" · ") : "đã hoàn thành mọi thế giới!"}</p>
      <div class="row" style="justify-content:flex-start;margin-top:6px"><button class="ghost small" id="go-review">📅 Ôn hôm nay${due ? ` · ${due} thẻ` : ""}</button><button class="ghost small" id="go-prof">Xem hồ sơ</button></div></div>` + todayCard() + twisterCard() + modesCard()) +
    (daysSinceDiag() >= RETEST_DAYS ? `<div class="card retest">🩺 Đã ${daysSinceDiag()} ngày kể từ lần kiểm tra trước. <b>Kiểm tra lại</b> để xem bạn tiến bộ thế nào.
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="go-retest">Kiểm tra lại (4 phút)</button></div></div>` : "") +
    `<h2>Bản đồ cấp độ</h2><p class="sub">Thứ tự theo mức ảnh hưởng tới việc người nghe hiểu bạn (xem "Cơ sở"). Thế giới được đề xuất sẽ mở khóa sớm.</p>` +
    WORLDS.map((w, i) => {
      const ok = unlocked(i);
      const total = stagesOf(w).reduce((s, st) => s + stars(w.id, st), 0);
      const r = rec.indexOf(w.id);
      const sk = store.save.skill[w.cat];
      return `<div class="card world ${ok ? "" : "locked"}" data-i="${i}">
        <div class="ico">${ok ? w.icon : "🔒"}</div>
        <div class="meta"><b>${w.title}</b> <small>· ${w.level}</small> ${r >= 0 ? `<span class="badge">🎯 Ưu tiên #${r + 1}</span>` : ""}<br>
        <small>${w.sounds}${sk != null ? ` · kỹ năng ${sk}%` : ""}</small></div>
        <div class="stars"><small>${total}/9 ★</small></div></div>`;
    }).join("") +
    (canSpeak() ? "" : `<div class="warn">Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome/Edge, hoặc bật Azure trong ⚙️ Cài đặt để được chấm tự động. Hiện tại bài kiểm tra chỉ dùng câu nghe và phần đọc chuyển sang tự đánh giá.</div>`);
  const g = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  g("#go-diag", startDiag);
  if (onboard) renderOnboarding($("#ob"), startDiag, home, 0, startWarmup); g("#go-retest", startDiag); g("#go-review", startReview); g("#go-quick", startQuick); g("#go-twist", startTwister); g("#go-prof", () => profile()); g("#go-speed", () => speedMode(home)); g("#go-surv", () => survivalMode(home));
  app().querySelectorAll(".world:not(.locked)").forEach((el) => (el.onclick = () => worldScreen(+el.dataset.i)));
  app().querySelectorAll(".world.locked").forEach((el) => (el.onclick = () => toast(WORLDS[+el.dataset.i].cat === "mix" ? "Hoàn thành 5 thế giới để mở Boss" : "Hoàn thành thế giới trước để mở khóa")));
}
export function worldScreen(i) {
  const w = WORLDS[i];
  nav("home");
  app().innerHTML = `<button class="back" id="bk">← Bản đồ</button>
    <h2>${w.icon} ${w.title}</h2><p class="sub">${w.level} · ${w.sounds}</p>
    <div class="tipbox evid">📚 <b>Vì sao cần luyện:</b> ${w.evidence}</div>
    <div class="tipbox">💡 <b>Mẹo phát âm:</b> ${w.tip}</div>
    ${(FOCUS[w.cat] || []).length ? `<div class="card"><b>👄 Khẩu hình các âm trọng tâm</b>
      <div class="mgallery">${FOCUS[w.cat].map((p) => `<figure class="mfig">${mouthSVG(p)}<figcaption><b>/${p}/</b> ${PHONES[p].name.replace(/^\/.+?\/ ?/, "")}<br><small>${phoneCaption(p)}</small></figcaption></figure>`).join("")}</div>
      <div class="sub mnote">Sơ đồ đơn giản hóa: vòng vàng = chỗ lưỡi/môi chạm, mũi tên = đường hơi, sóng xanh = rung cổ họng.</div></div>` : ""}` +
    stagesOf(w).map((k) => { const s = stageInfo(k); return `<div class="card stage"><div><b>${s.icon} ${s.name}</b><br><small class="sub">${s.desc}</small></div>
      <div style="text-align:right"><div class="stars">${starStr(stars(w.id, k))}</div><button data-s="${k}">Chơi</button></div></div>`; }).join("");
  const B = BOSSES[w.cat], beaten = store.save.boss[w.id], ready = complete(w);
  app().insertAdjacentHTML("beforeend", `<div class="card stage bosscard ${ready ? "" : "locked"}"><div><b>⚔️ Boss: ${B.icon} ${B.name}</b><br>
    <small class="sub">${ready ? (beaten ? `Đã hạ ngày ${beaten.split("-").reverse().slice(0, 2).join("/")} · đánh lại để luyện thêm` : "Đọc câu để hạ boss. Thắng lần đầu +100 XP") : "Qua cả 3 màn (≥ 1 sao) để gặp boss"}</small></div>
    <div style="text-align:right">${beaten ? "🏆" : ""}<button id="boss" ${ready ? "" : "disabled"}>${ready ? "Đánh" : "🔒"}</button></div></div>`);
  if (ready) $("#boss").onclick = () => bossBattle(w, () => worldScreen(i));
  $("#bk").onclick = home;
  app().querySelectorAll("button[data-s]").forEach((b) => (b.onclick = () => startStage(i, b.dataset.s)));
}
export function startStage(i, kind) {
  const w = WORLDS[i];
  play({ items: stageItems(w, kind), onExit: () => worldScreen(i), onFinish: (scores) => {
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
    const msg = st === 3 ? "Xuất sắc! 🎉" : st === 2 ? "Rất tốt!" : st === 1 ? "Qua màn!" : "Chưa qua, luyện thêm nhé 💪";
    const nowDone = !wasDone && complete(w);
    app().innerHTML = `<div class="card" style="text-align:center"><h2>${msg}</h2>
      <div class="stars" style="font-size:44px">${starStr(st)}</div>
      <div class="score ${st >= 2 ? "good" : st ? "mid" : "low"}">${sc}/100</div>${moHTML(moLine(sc))}
      <p class="sub">+${gain} XP · kỹ năng ${CAT_NAME[w.cat] || "tổng hợp"}: ${store.save.skill[w.cat] ?? "–"}%</p>
      ${nowDone ? `<p>🏁 Hoàn thành <b>${w.title}</b>! Thế giới tiếp theo đã mở.</p>` : ""}
      <div class="row"><button class="ghost" id="again">🔁 Chơi lại</button><button id="back">Về thế giới</button></div></div>`;
    $("#again").onclick = () => startStage(i, kind);
    $("#back").onclick = () => worldScreen(i);
  } });
}
export function startDiag() {
  nav("diag");
  app().innerHTML = `<div class="card"><h2>🩺 Bài kiểm tra đầu vào</h2>
    <p>Bài gồm 16 câu, mỗi nhóm lỗi 2 câu: nghe phân biệt cặp từ, đọc từ để máy chấm, phân loại đuôi -ed/-s và tìm trọng âm.</p>
    <p class="sub">Hãy làm ở nơi yên tĩnh, đeo tai nghe nếu có. Đừng đoán: nếu không chắc, cứ chọn theo cảm nhận để kết quả phản ánh đúng trình độ của bạn.</p>
    <div class="row"><button id="start">Bắt đầu</button></div></div>`;
  $("#start").onclick = () => play({ items: diagItems(canSpeak()), mode: "diag", onExit: home, onFinish: (scores, items) => {
    const by = scoresByCat(items, scores);
    for (const c in by) store.save.skill[c] = avg(by[c]);
    store.save.diag = dayStr(Date.now());
    snapshot();
    store.save.xp += 30; streak(); persist(store.save);
    track("diag");
    profile(true);
  } });
}
// 🎮 Chơi thử 1 phút: 3 câu Tai nạn phát âm rồi mời làm bài kiểm tra
export function startWarmup() {
  play({ items: warmupItems(), mode: "warmup", onExit: home, onFinish: (scores) => {
    markOnboarded();
    const right = scores.filter((x) => x >= 75).length;
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🚑 ${right}/3 tai nạn được phát hiện!</h2>
      ${moHTML(right === 3 ? "Tai thính ghê! Giờ thử xem miệng có thính như tai không 😏" : "Thấy chưa, phát âm sai một chút là thành chuyện cười ngay 😆 Mo giúp bạn tìm đúng lỗi của mình nhé!")}
      <p>Làm <b>bài kiểm tra 4 phút</b> để Mo xếp lộ trình riêng cho bạn.</p>
      <div class="row"><button id="go-diag2">🩺 Kiểm tra ngay</button><button class="ghost" id="back">Để sau</button></div></div>`;
    $("#go-diag2").onclick = startDiag; $("#back").onclick = home;
  } });
}
// ▶️ Luyện 5 phút: thẻ đến hạn + điểm yếu + 1 tai nạn phát âm
export function startQuick() {
  const items = buildSession(store.save);
  play({ items, mode: "quick", onExit: home, onFinish: (scores) => {
    const by = scoresByCat(items, scores);
    for (const c in by) recordSkill(c, avg(by[c]));
    const a = avg(scores), gain = 15 + Math.round(a / 4);
    store.save.xp += gain; streak(); persist(store.save); header();
    track("review");
    celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🏁 Xong 5 phút!</h2>
      <div class="score ${a >= 75 ? "good" : a >= 55 ? "mid" : "low"}">${a}/100</div>${moHTML(moLine(a))}
      <p class="sub">+${gain} XP · ${items.length} câu · câu sai sẽ quay lại ngày mai</p>
      <div class="row"><button class="ghost" id="more">⚡ Thêm 60 giây Tốc độ?</button><button id="back">Về bản đồ</button></div></div>`;
    $("#more").onclick = () => speedMode(home); $("#back").onclick = home;
  } });
}
// 🌀 Thử thách líu lưỡi tuần này: đọc 1 câu, lưu kỷ lục tuần, chia sẻ thách bạn bè
export function startTwister() {
  const { week, item } = twisterOfWeek();
  setMode("twister");
  nav("home");
  app().innerHTML = `<button class="back" id="bk">← Bản đồ</button><p class="sub" style="text-align:center">🌀 Thử thách líu lưỡi tuần ${week.slice(-3)} · đọc thật nhanh và rõ!</p><div class="card" id="card"></div>`;
  $("#bk").onclick = home;
  const t0 = performance.now();
  RENDER.sent(item, $("#card"), (score) => {
    track("time", { secs: Math.round((performance.now() - t0) / 1000) });
    const prev = store.save.twist.week === week ? store.save.twist.best : 0;
    track("twister", { score, week });
    store.save.xp += 10 + Math.round(score / 10); streak(); persist(store.save); header();
    if (score > prev) celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>🌀 ${score > prev ? "Kỷ lục mới!" : "Hoàn thành!"}</h2>
      <div class="sent" style="font-size:18px">${esc(item.d[0])}</div>
      <div class="score ${score >= 75 ? "good" : score >= 55 ? "mid" : "low"}">${score}/100</div>${moHTML(moLine(score))}
      <p class="sub">Kỷ lục tuần này: ${Math.max(prev, score)}</p>
      <div class="row"><button id="tshare">📤 Thách bạn bè</button><button class="ghost" id="again">🔁 Thử lại</button><button class="ghost" id="back">Về bản đồ</button></div></div>`;
    $("#tshare").onclick = async () => { const r = await shareTwister(item.d[0], Math.max(prev, score)); if (r === "downloaded") toast("Đã lưu ảnh thách đấu vào máy"); };
    $("#again").onclick = startTwister; $("#back").onclick = home;
  });
}
// Ôn hôm nay: thẻ đến hạn trước (tối đa 10); ít hơn 5 thẻ thì bù bằng câu của 2 nhóm yếu nhất
export function startReview() {
  const items = dueItems(store.save);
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
    app().innerHTML = `<div class="card" style="text-align:center"><h2>📅 Ôn xong!</h2>
      <div class="score ${a >= 75 ? "good" : a >= 55 ? "mid" : "low"}">${a}/100</div>
      <p class="sub">+${gain} XP · ${items.length} thẻ</p>
      <p>${again ? `🔁 ${again} thẻ chưa đạt sẽ quay lại <b>ngày mai</b>.` : "🎉 Tất cả đều đạt! Các thẻ sẽ giãn lịch ôn dần."}</p>
      <div class="row"><button class="ghost" id="prof">Xem hồ sơ</button><button id="back">Về bản đồ</button></div></div>`;
    $("#prof").onclick = () => profile(); $("#back").onclick = home;
  } });
}
export function profile(fromDiag) {
  nav("prof");
  if (!store.save.diag) {
    app().innerHTML = `<div class="card"><h2>📊 Hồ sơ phát âm</h2><p>Bạn chưa làm bài kiểm tra đầu vào.</p><button id="d">Kiểm tra ngay</button></div>`;
    $("#d").onclick = startDiag; return;
  }
  const rows = REAL.map((w) => ({ w, sk: store.save.skill[w.cat] ?? null })).sort((a, b) => need(b.w) - need(a.w));
  const errs = Object.entries(store.save.errs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const phRows = Object.entries(store.save.ph).filter(([, o]) => o.n >= 3).map(([p, o]) => [p, Math.round(o.sum / o.n), o.n]).sort((a, b) => a[1] - b[1]).slice(0, 8);
  const rec = recommended();
  const best = bestProgress();
  const fmt = (d) => { const [, m, dd] = d.split("-"); return `${+dd}/${+m}`; };
  app().innerHTML = `<div class="card"><h2>📊 Hồ sơ phát âm ${fromDiag ? "– kết quả kiểm tra" : ""}</h2>
    <p class="sub">Kiểm tra lần gần nhất: ${fmt(store.save.diag)}. Điểm cập nhật mỗi khi bạn luyện; thẻ xếp theo mức cần ưu tiên = (100 − điểm) × mức ảnh hưởng.</p>
    ${best ? `<p class="best">📈 Tiến bộ nhiều nhất: <b>${CAT_NAME[best.cat]}</b> +${best.delta} điểm kể từ ${fmt(best.fromDay)}</p>` : ""}
    <div class="tiles">${rows.map(({ w }) => progressTile(CAT_NAME[w.cat], w.icon, progressSince(w.cat), series(w.cat))).join("")}</div>
    <details class="tbl"><summary>Xem bảng số liệu theo ngày</summary>${historyTable(store.save.hist, rows.map(({ w }) => w.cat), CAT_NAME)}</details>
    </div>
    ${phRows.length ? `<div class="card"><h3>🔬 Âm vị yếu nhất (Azure)</h3><p class="sub">Điểm trung bình của từng âm qua các lần đọc. Chỉ tính âm đã đọc ít nhất 3 lần.</p>
      ${phRows.map(([p, v, n]) => `<div class="bar"><span>/${esc(p)}/ <small class="sub">${n} lần</small></span><div class="track"><i style="width:${v}%;background:${v >= 80 ? "var(--ok)" : v >= 60 ? "var(--gold)" : "var(--bad)"}"></i></div><b>${v}</b></div>`).join("")}</div>` : ""}
    <div class="card"><h3>🏅 Huy hiệu <small class="sub">${Object.keys(store.save.badges).length}/${BADGES.length}</small></h3>
      <div class="badges">${BADGES.map((b) => { const got = store.save.badges[b.id];
        return `<div class="bdg ${got ? "got" : ""}" title="${esc(b.desc)}"><span>${got ? b.icon : "🔒"}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`; }).join("")}</div>
      <p class="sub" style="margin-top:8px">Kỷ lục: ⚡ Tốc độ ${store.save.best.speed || 0} điểm · ❤️ Sinh tồn ${store.save.best.survival || 0} câu</p>
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="share">📤 Chia sẻ thành tích</button></div></div>
    <div class="card"><h3>📒 Sổ tai nạn <small class="sub">${Object.keys(store.save.accidents).length}/${ACCIDENTS.length}</small></h3>
      <p class="sub">Mỗi lần gặp một "tai nạn phát âm" (trong Luyện 5 phút hoặc khi đọc), thẻ sẽ được mở ở đây.</p>
      <div class="accbook">${ACCIDENTS.map((a) => store.save.accidents[a.id]
        ? `<div class="accpage got" title="${esc(a.say)} → ${esc(a.wrong)}"><span>${a.emoji}</span><b>${esc(a.pair[0])} → ${esc(a.pair[1])}</b><small>${esc(a.badVi)}</small></div>`
        : `<div class="accpage"><span>❔</span><b>???</b><small>${esc(CAT_NAME[a.cat])}</small></div>`).join("")}</div></div>
    <div class="card"><h3>🩺 Lỗi máy phát hiện nhiều nhất</h3>${errs.length ? errs.map(([k, n]) => `<div class="stage"><span>${esc(k)}</span><b>${n} lần</b></div>`).join("")
      : `<p class="sub">Chưa có dữ liệu. Các lỗi sẽ được ghi lại khi bạn luyện đọc.</p>`}</div>
    <div class="card"><h3>🎯 Đề xuất</h3>${rec.length ? rec.map((id, k) => { const w = WORLDS.find((x) => x.id === id);
      return `<div class="stage"><span>${k + 1}. ${w.icon} <b>${w.title}</b> <small class="sub">${w.level}</small></span><button data-w="${WORLDS.indexOf(w)}">Luyện</button></div>`; }).join("") : "<p>Bạn đã hoàn thành tất cả. Hãy thử Boss!</p>"}
      <div class="row"><button class="ghost" id="re">🔁 Kiểm tra lại</button><button id="map">Về bản đồ</button></div></div>`;
  app().querySelectorAll("button[data-w]").forEach((b) => (b.onclick = () => worldScreen(+b.dataset.w)));
  $("#re").onclick = startDiag; $("#map").onclick = home;
  $("#share").onclick = async () => { const r = await shareCard(); if (r === "downloaded") toast("Đã lưu ảnh thành tích vào máy"); };
}
export function research() {
  nav("res");
  app().innerHTML = `<div class="card"><h2>📚 Cơ sở xây dựng cấp độ</h2>
    <p>Các cấp độ được xếp theo hai tiêu chí: <b>(1)</b> mức bằng chứng nghiên cứu rằng người Việt hay mắc lỗi đó, và <b>(2)</b> mức lỗi đó làm người nghe khó hiểu, dựa trên lý thuyết <i>tải chức năng</i>. Theo Munro & Derwing (2006), tập trung vào lỗi tải cao giúp người nghe hiểu bạn tốt hơn.</p>
    <p class="sub">Lưu ý: phần lớn nghiên cứu về người Việt có mẫu nhỏ. Vì vậy game dùng thêm bài kiểm tra đầu vào để đo lỗi thực tế của chính bạn.</p></div>` +
    REAL.map((w) => `<div class="card"><b>${w.icon} ${w.title}</b> <small class="sub">${w.level} · mức ưu tiên ${Math.round(PRIORITY[w.cat] * 100)}%</small><p style="margin:6px 0 0">${w.evidence}</p></div>`).join("") +
    `<div class="card"><h3>Nguồn chính</h3><ul class="src">
      <li><a href="https://www.researchgate.net/publication/29753057" target="_blank" rel="noopener">Difficulties for Vietnamese when pronouncing English: Final consonants</a></li>
      <li><a href="https://www.researchgate.net/publication/386332761" target="_blank" rel="noopener">English pronunciation problems among Vietnamese learners: an empirical study</a></li>
      <li><a href="https://www.academia.edu/31932060" target="_blank" rel="noopener">Influence of Vietnamese pronunciation on English final consonants</a></li>
      <li><a href="https://www.researchgate.net/publication/366187719" target="_blank" rel="noopener">Common mistakes in pronouncing English consonant clusters (Vietnamese learners)</a></li>
      <li><a href="https://www.researchgate.net/publication/396040388" target="_blank" rel="noopener">Problems in the pronunciation of English consonant clusters (English-majored students)</a></li>
      <li><a href="https://www.researchgate.net/publication/305722396" target="_blank" rel="noopener">Pronunciation of /ð/ and /θ/ by adult Vietnamese EFL learners</a></li>
      <li><a href="https://www.researchgate.net/publication/352245663" target="_blank" rel="noopener">The problem of pronouncing the English th sounds of Vietnamese learners</a></li>
      <li><a href="https://www.researchgate.net/publication/277126864" target="_blank" rel="noopener">Mistake or Vietnamese English</a></li>
      <li><a href="https://patrickhayeck.wordpress.com/resources/common-pronunciation-problems/vietnamese-pronunciation-problems/" target="_blank" rel="noopener">Vietnamese pronunciation problems (classroom notes)</a></li>
      <li><a href="https://www.frontiersin.org/articles/10.3389/fcomm.2021.627378" target="_blank" rel="noopener">Sewell (2021): Functional load in L2 pronunciation</a></li>
      <li><a href="https://iastate.pressbooks.pub/teachingpronunciation/chapter/chapter-2-pronunciation-in-language-teaching/" target="_blank" rel="noopener">Levis: Pronunciation in language teaching</a></li>
    </ul></div>`;
}

export function settings(msg) {
  nav("set");
  const c = azure.cfg;
  const goal = setting(store.save, "goal");
  app().innerHTML = `<div class="card"><h2>⚙️ Cài đặt</h2>
    <b>🎯 Mục tiêu mỗi ngày</b>
    <div class="seg" id="goalseg">${[3, 5, 10, 15].map((m) => `<label><input type="radio" name="goal" value="${m}" ${m === goal ? "checked" : ""}> ${m} phút</label>`).join("")}</div>
    <p class="sub">Luyện đều mỗi ngày một ít hiệu quả hơn luyện dồn một lần. <a href="guide.html" style="color:var(--pri)">📖 Hướng dẫn cho học sinh & giáo viên</a></p>
    <label class="chk"><input type="checkbox" id="sfx" ${setting(store.save, "sfx") ? "checked" : ""}> 🔊 Âm thanh hiệu ứng</label>
    <label class="chk"><input type="checkbox" id="vib" ${setting(store.save, "vib") ? "checked" : ""}> 📳 Rung khi trả lời (điện thoại)</label>
    <b>🦜 Tính cách của Mo</b>
    <div class="seg">${Object.entries(PERSONAS).map(([v, t]) => `<label><input type="radio" name="mo" value="${v}" ${setting(store.save, "mo") === v ? "checked" : ""}> ${t}</label>`).join("")}</div>
    <b>⏰ Nhắc mình luyện mỗi ngày</b>
    <div class="row" style="justify-content:flex-start;align-items:center"><input type="time" id="rtime" value="${esc(setting(store.save, "remind"))}" aria-label="Giờ nhắc"><button class="ghost" id="rics">📅 Thêm vào Lịch</button></div>
    <p class="sub">Tải file lịch (.ics) rồi mở bằng app Lịch trên điện thoại: mỗi ngày đúng giờ, Mo sẽ "réo" bạn.</p>
    <b>🎨 Giao diện</b>
    <div class="seg">${[["auto", "Theo máy"], ["light", "☀️ Sáng"], ["dark", "🌙 Tối"]].map(([v, t]) => `<label><input type="radio" name="theme" value="${v}" ${(store.save.settings.theme || "auto") === v ? "checked" : ""}> ${t}</label>`).join("")}</div>
    <div class="seg">${[["normal", "Chữ thường"], ["large", "🔎 Chữ lớn"]].map(([v, t]) => `<label><input type="radio" name="text" value="${v}" ${(store.save.settings.text || "normal") === v ? "checked" : ""}> ${t}</label>`).join("")}</div></div>
    <div class="card"><h2>🎙️ Chấm điểm</h2>
    <p>Đang dùng: <b>${useAz() ? "Azure Pronunciation Assessment (chấm từng âm vị)" : SR ? "Nhận dạng giọng nói của trình duyệt" : "Tự đánh giá"}</b></p>
    <label class="chk"><input type="checkbox" id="on" ${c.on ? "checked" : ""}> Dùng Azure để chấm phát âm</label>
    <div class="seg"><label><input type="radio" name="mode" value="token" ${c.mode === "token" ? "checked" : ""}> Token server (khuyên dùng)</label>
      <label><input type="radio" name="mode" value="key" ${c.mode === "key" ? "checked" : ""}> Nhập key trực tiếp</label></div>
    <div id="m-token" ${c.mode === "token" ? "" : "hidden"}><label>URL token server<input id="turl" value="${esc(c.tokenUrl)}"></label>
      <p class="sub">Chạy <code>node server.js</code> kèm biến môi trường <code>AZURE_SPEECH_KEY</code>, <code>AZURE_SPEECH_REGION</code>. Key được giữ trên server; trình duyệt chỉ nhận token sống 10 phút.</p></div>
    <div id="m-key" ${c.mode === "key" ? "" : "hidden"}>
      <div class="warn">Key sẽ lưu trong trình duyệt này. Chỉ dùng trên máy cá nhân, KHÔNG dùng khi đưa game lên mạng cho người khác.</div>
      <label>Key Azure Speech<input id="akey" type="password" autocomplete="off" value="${esc(c.key)}"></label>
      <label>Region (ví dụ southeastasia, eastus)<input id="areg" value="${esc(c.region)}"></label></div>
    <label>Giới hạn lượt chấm Azure mỗi ngày (kiểm soát chi phí)<input id="azl" type="number" min="0" max="500" value="${setting(store.save, "azLimit")}"></label>
    <p class="sub">Hôm nay đã dùng ${azureUsed(store.save, dayStr(Date.now()))} lượt. Chấm kết hợp: Azure chỉ dùng cho bài kiểm tra, Boss, nhóm lỗi còn yếu (dưới 60 điểm) và khi bạn bấm "🔬 Chấm kỹ"; còn lại dùng nhận dạng miễn phí của trình duyệt.</p>
    <div class="row" style="justify-content:flex-start"><button id="sv">Lưu</button><button class="ghost" id="ts">Kiểm tra kết nối</button></div>
    <div class="heard" id="st" style="text-align:left">${msg ? esc(msg) : ""}</div></div>
    <div class="card"><h3>Lấy key Azure</h3><ol class="src"><li>Vào portal.azure.com → tạo tài nguyên <b>Speech</b> (gói Free F0 có hạn mức miễn phí hằng tháng).</li>
      <li>Mở tài nguyên → <b>Keys and Endpoint</b> → chép <b>KEY 1</b> và <b>Location/Region</b>.</li>
      <li>Chọn region gần (southeastasia) để giảm độ trễ.</li></ol></div>
    <div class="card"><h3>💾 Dữ liệu của bạn</h3>
      <p class="sub">Tiến độ chỉ lưu trên thiết bị này. Hãy xuất file sao lưu nếu muốn chuyển sang máy khác.</p>
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="exp">⬇️ Xuất sao lưu</button>
        <label class="btn ghost" for="imp">⬆️ Nhập sao lưu</label><input type="file" id="imp" accept="application/json,.json" hidden>
        <button class="ghost danger" id="wipe">🗑️ Xóa dữ liệu</button></div>
      <div class="heard" id="dst" style="text-align:left"></div></div>
    ${pilotCardHTML()}
    <div class="card privacy"><h3>🔒 Quyền riêng tư</h3><ul class="src">
      <li><b>Tiến độ</b> (điểm, lịch ôn, huy hiệu) chỉ lưu trên thiết bị này. Không có tài khoản, không gửi lên máy chủ nào.</li>
      <li><b>Giọng đọc khi chấm bằng trình duyệt:</b> Chrome/Edge gửi âm thanh tới dịch vụ nhận dạng của Google/Microsoft để chuyển thành chữ, theo chính sách của trình duyệt.</li>
      <li><b>Giọng đọc khi chấm bằng Azure:</b> gửi tới Azure Speech để chấm rồi trả kết quả về; game không lưu bản ghi.</li>
      <li><b>Ghi âm để so sánh</b> chỉ nằm trong bộ nhớ của trang, không gửi đi đâu, và bị xóa khi sang câu khác.</li>
      <li>Bấm <b>🗑️ Xóa dữ liệu</b> ở trên để xóa toàn bộ tiến độ trên máy.</li></ul></div>`;
  app().querySelectorAll("input[name=mo]").forEach((r) => (r.onchange = () => {
    store.save.settings.mo = r.value; persist(store.save); toast(r.value === "khia" ? "😏 Mo đã bật chế độ cà khịa. Chuẩn bị tinh thần nhé!" : "😇 Mo sẽ dịu dàng hơn từ giờ.");
  }));
  $("#rics").onclick = () => {
    const time = $("#rtime").value || "20:00";
    store.save.settings.remind = time; persist(store.save);
    const url = location.href.replace(/[#?].*$/, "");
    downloadBlob(new Blob([makeIcs({ time, url })], { type: "text/calendar" }), "nhac-luyen-phat-am.ics");
  };
  for (const k of ["theme", "text"]) app().querySelectorAll(`input[name=${k}]`).forEach((r) => (r.onchange = () => {
    store.save.settings[k] = r.value; persist(store.save); applyLook(store.save.settings);
  }));
  for (const k of ["sfx", "vib"]) $(`#${k}`).onchange = (e) => { store.save.settings[k] = e.target.checked; persist(store.save); };
  app().querySelectorAll("input[name=goal]").forEach((r) => (r.onchange = () => {
    store.save.settings.goal = +r.value; persist(store.save); toast(`Mục tiêu mới: ${r.value} phút mỗi ngày`);
  }));
  app().querySelectorAll("input[name=mode]").forEach((r) => (r.onchange = () => { $("#m-token").hidden = r.value !== "token"; $("#m-key").hidden = r.value !== "key"; }));
  const read = () => ({ on: $("#on").checked, mode: app().querySelector("input[name=mode]:checked").value,
    tokenUrl: $("#turl").value.trim() || "api/speech-token", key: $("#akey").value.trim(), region: $("#areg").value.trim().toLowerCase() });
  $("#azl").onchange = (e) => { store.save.settings.azLimit = Math.max(0, Math.min(500, +e.target.value || 0)); persist(store.save); };
  $("#sv").onclick = () => { azure.set(read()); settings("Đã lưu." + (azure.cfg.on && !azure.enabled() ? " Chưa đủ thông tin để bật Azure." : "")); };
  $("#ts").onclick = async () => {
    azure.set(read()); $("#st").textContent = "Đang kiểm tra...";
    try { $("#st").innerHTML = `<span class="w-ok">✅ ${esc(await azure.test())}</span>`; }
    catch (e) { $("#st").innerHTML = `<span class="w-bad">❌ ${esc(e.message)}</span>`; }
  };
  bindPilot(() => settings());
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
      if (!confirm(`Thay tiến độ hiện tại bằng file sao lưu (${s.xp} XP)?`)) return;
      store.save = s; persist(s); await flush(); header();
      $("#dst").innerHTML = `<span class="w-ok">✅ Đã nhập sao lưu: ${s.xp} XP</span>`;
    } catch (err) { $("#dst").innerHTML = `<span class="w-bad">❌ ${esc(err.message)}</span>`; }
    e.target.value = "";
  };
  $("#wipe").onclick = async () => {
    if (!confirm("Xóa toàn bộ tiến độ trên thiết bị này? Không thể hoàn tác.")) return;
    await wipe(); store.save = defaultSave(); header();
    $("#dst").innerHTML = `<span class="w-ok">Đã xóa dữ liệu.</span>`;
  };
}
