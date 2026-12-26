// Lưu tiến độ: IndexedDB (dự phòng localStorage), tự chuyển dữ liệu từ bản cũ, xuất/nhập sao lưu.
import { t } from "../i18n/index.js";
export const SAVE_VERSION = 3;
export const LEGACY_KEYS = ["pq-save-v2"];
const FALLBACK_KEY = "pq-save-v3";
const DB = "pronunciation-quest", STORE = "kv", ID = "save";
export const VOICE_KEY = "voice"; // nhật ký giọng nói: {first, last}, mỗi bản {d, type, buf}

export function defaultSave() {
  return {
    v: SAVE_VERSION, t: 0, xp: 0, streak: 0, last: "", prog: {}, skill: {}, errs: {}, diag: "", ph: {}, srs: {}, hist: [],
    lvl: {},        // số lần luyện nhóm âm kể từ lần lên bậc gần nhất: {cat: n} (xem levels.js)
    mastery: {},    // bậc thạo từng nhóm âm: {cat: 0..3} (đã qua thử thách tới bậc nào)
    errLog: [],     // lỗi gần đây có mốc thời gian: [{key, ts, word}], giới hạn ERR_LOG_MAX (game.js)
    freeze: 0,      // số lượt đóng băng chuỗi
    stats: {},      // bộ đếm cho huy hiệu: answers, correct, reviews, records, bosses…
    best: {},       // kỷ lục: speed, survival, twister
    boss: {},       // boss đã thắng: {worldId: ngày}
    badges: {},     // huy hiệu: {id: ngày}
    quests: {},     // nhiệm vụ hôm nay: {d, list, bonus}
    day: {},        // thời gian luyện hôm nay: {d, secs, goalHit}
    azure: {},      // lượt chấm Azure hôm nay: {d, n}
    settings: {},   // goal (phút), sfx, vib, azLimit, theme, text…
    pilot: {},      // thí điểm: {code, consent, audio, joined}
    daylog: [],     // nhật ký theo ngày cho thí điểm
    accidents: {},  // Sổ tai nạn: {id: ngày gặp lần đầu}
    twist: {},      // thử thách líu lưỡi: {week, best}
    shop: { coins: 0, earned: 0, owned: {}, equip: {}, shield: 0 }, // 🪙 xu, đồ đã mua {id: ngày}, đang đeo {outfit, theme}, khiên Boss, init (ngày nhận quà chào mừng)
    league: {},     // 🏆 Giải đấu tuần: {week, tier 0..4, base (XP đầu tuần), seed, best, wins, last: kết quả tuần trước}
    path: { stars: {}, chests: {}, skip: {} } // 🧗 Đường chinh phục: {order: [worldId], stars: {level: 1..3}, chests: {level: ngày}, skip: {worldId: ngày}}
  };
}
const kind = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);
export const ERR_LOG_MAX = 200; // đủ để xếp hạng "lỗi gần nhất" (topErrors), không cần giữ mãi mãi
const strOrNull = (v) => (typeof v === "string" ? v : null);
// Mỗi mục errLog phải dùng được ngay (bản sao lưu có thể chứa rác, ví dụ [null])
function cleanErrLog(log) {
  return log.filter((e) => e && typeof e === "object" && typeof e.key === "string" && e.key && Number.isFinite(e.ts))
    .map((e) => ({ key: e.key, ts: e.ts, word: strOrNull(e.word), lost: strOrNull(e.lost) }))
    .slice(-ERR_LOG_MAX);
}
const isObj = (v) => kind(v) === "object";
const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
// Giữ các mục {k: v} có v hợp lệ (ok), có thể biến đổi v (map)
const pickVals = (o, ok, map = (v) => v) => Object.fromEntries(Object.entries(o).filter(([, v]) => ok(v)).map(([k, v]) => [k, map(v)]));
// Chuẩn hóa dữ liệu từ bất kỳ phiên bản nào: chỉ giữ trường đã biết và đúng kiểu.
export function normalize(raw) {
  const s = defaultSave();
  if (!raw || typeof raw !== "object") return s;
  for (const k of Object.keys(s)) {
    if (k === "v") continue;
    const v = raw[k];
    if (v == null) continue;
    if (kind(v) === kind(s[k])) s[k] = v;
  }
  // Các trường lồng nhau cũng phải đúng kiểu: một bản sao lưu sửa tay hoặc hỏng (ví dụ srs: {"x": null},
  // hist: [1]) nếu lọt qua sẽ làm app lỗi ngay khi mở và lỗi mãi vì đã được lưu lại.
  for (const k of ["t", "xp", "streak", "freeze"]) if (!Number.isFinite(s[k]) || s[k] < 0) s[k] = 0;
  s.skill = pickVals(s.skill, (v) => Number.isFinite(v), (v) => Math.max(0, Math.min(100, Math.round(v))));
  s.errs = pickVals(s.errs, (v) => Number.isFinite(v) && v > 0);
  s.srs = pickVals(s.srs, (r) => isObj(r) && Number.isInteger(r.b) && r.b >= 1 && r.b <= 5 && isDay(r.due));
  s.prog = pickVals(s.prog, isObj, (o) => pickVals(o, (v) => Number.isInteger(v) && v >= 0 && v <= 3));
  s.ph = pickVals(s.ph, (o) => isObj(o) && Number.isFinite(o.n) && o.n > 0 && Number.isFinite(o.sum));
  s.hist = s.hist.filter((e) => isObj(e) && isDay(e.d) && isObj(e.skill))
    .map((e) => ({ d: e.d, skill: pickVals(e.skill, Number.isFinite) }));
  const n0 = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
  s.daylog = s.daylog.filter((e) => isObj(e) && isDay(e.d))
    .map((e) => ({ ...e, secs: n0(e.secs), answers: n0(e.answers), correct: n0(e.correct), modes: isObj(e.modes) ? pickVals(e.modes, Number.isFinite) : {} }));
  for (const k of ["boss", "badges", "accidents"]) s[k] = pickVals(s[k], (v) => typeof v === "string");
  for (const k of ["stats", "best"]) s[k] = pickVals(s[k], (v) => Number.isFinite(v) && v >= 0);
  const Q = s.quests; // thiếu hoặc hỏng thì bỏ: ensureQuests tạo lại
  s.quests = isDay(Q.d) && Array.isArray(Q.list) && Q.list.length && Q.list.every((i) => isObj(i) && typeof i.id === "string" && Number.isFinite(i.goal) && Number.isFinite(i.prog)) ? Q : {};
  s.day = isDay(s.day.d) ? { d: s.day.d, secs: n0(s.day.secs), goalHit: s.day.goalHit === true } : {};
  s.azure = isDay(s.azure.d) ? { d: s.azure.d, n: n0(s.azure.n) } : {};
  s.twist = typeof s.twist.week === "string" ? { week: s.twist.week, best: n0(s.twist.best) } : {};
  s.settings = { ...s.settings };
  if (!(Number.isFinite(s.settings.goal) && s.settings.goal > 0)) delete s.settings.goal;
  if (!(Number.isFinite(s.settings.azLimit) && s.settings.azLimit >= 0)) delete s.settings.azLimit;
  s.errLog = cleanErrLog(s.errLog);
  s.mastery = Object.fromEntries(Object.entries(s.mastery).filter(([, v]) => Number.isInteger(v) && v >= 0 && v <= 3));
  const P = s.path;
  s.path = {
    ...(Array.isArray(P.order) && P.order.every((x) => typeof x === "string") ? { order: P.order } : {}),
    stars: isObj(P.stars) ? pickVals(P.stars, (v) => Number.isInteger(v) && v >= 1 && v <= 3) : {},
    chests: isObj(P.chests) ? pickVals(P.chests, (v) => typeof v === "string") : {},
    skip: isObj(P.skip) ? pickVals(P.skip, (v) => typeof v === "string") : {}
  };
  const S0 = s.shop, cnt = (v) => (Number.isInteger(v) && v >= 0 ? v : 0);
  s.shop = {
    coins: cnt(S0.coins), earned: cnt(S0.earned), shield: Math.min(3, cnt(S0.shield)),
    owned: isObj(S0.owned) ? pickVals(S0.owned, (v) => typeof v === "string") : {},
    equip: isObj(S0.equip) ? pickVals(S0.equip, (v) => typeof v === "string") : {},
    ...(isDay(S0.init) ? { init: S0.init } : {})
  };
  const L0 = s.league, int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const La = L0.last;
  s.league = {
    ...(typeof L0.week === "string" ? { week: L0.week } : {}),
    ...(int(L0.tier, 0, 4) ? { tier: L0.tier } : {}), ...(int(L0.best, 0, 4) ? { best: L0.best } : {}),
    ...(Number.isFinite(L0.base) && L0.base >= 0 ? { base: L0.base } : {}), ...(Number.isInteger(L0.seed) ? { seed: L0.seed } : {}),
    ...(int(L0.wins, 0, 1e6) ? { wins: L0.wins } : {}),
    ...(isObj(La) && typeof La.week === "string" && int(La.rank, 1, 20) && int(La.from, 0, 4) && int(La.to, 0, 4)
      ? { last: { week: La.week, rank: La.rank, xp: cnt(La.xp), from: La.from, to: La.to, coins: cnt(La.coins), seen: La.seen === true } } : {})
  };
  s.lvl = Object.fromEntries(Object.entries(s.lvl).filter(([, v]) => Number.isInteger(v) && v >= 0));
  return s;
}
export function exportText(save, now = new Date()) {
  return JSON.stringify({ app: "pronunciation-quest", v: SAVE_VERSION, exported: now.toISOString(), save }, null, 1);
}
export function parseImport(text) {
  let o;
  try { o = JSON.parse(text); } catch (e) { throw new Error(t("File không phải JSON hợp lệ")); }
  if (!o || typeof o !== "object") throw new Error(t("File sao lưu không hợp lệ"));
  if (o.app && o.app !== "pronunciation-quest") throw new Error(t("File sao lưu của ứng dụng khác"));
  const raw = o.save || o;
  if (typeof raw.xp !== "number") throw new Error(t("File sao lưu thiếu dữ liệu tiến độ"));
  return normalize(raw);
}

// ---------- IndexedDB (chỉ chạy trong trình duyệt) ----------
let dbp = null;
function openDb() {
  if (dbp) return dbp;
  dbp = new Promise((res) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
      r.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
  return dbp;
}
const tx = (db, mode, fn) => new Promise((res, rej) => {
  const t = db.transaction(STORE, mode), req = fn(t.objectStore(STORE));
  t.oncomplete = () => res(req && req.result);
  t.onerror = () => rej(t.error);
  t.onabort = () => rej(t.error); // hết chỗ (QuotaExceeded) chỉ bắn "abort": thiếu dòng này thì flush() chờ mãi
});
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// Có 2 bản: IndexedDB và bản sao localStorage (ghi đồng bộ nên luôn kịp trước khi trang đóng).
// Khi khởi động lấy bản có dấu thời gian t mới hơn.
export function newest(...cands) {
  return cands.filter(Boolean).reduce((a, b) => (!a || (b.t || 0) > (a.t || 0) ? b : a), null);
}
export async function loadSave() {
  const db = await openDb();
  let idbVal = null, lsVal = null;
  if (db) { try { idbVal = await tx(db, "readonly", (s) => s.get(ID)); } catch (e) {} }
  try { lsVal = JSON.parse(lsGet(FALLBACK_KEY) || "null"); } catch (e) {}
  const best = newest(idbVal, lsVal);
  if (best) return normalize(best);
  // Lần đầu: chuyển dữ liệu từ bản cũ (localStorage) nếu có
  for (const k of LEGACY_KEYS) {
    const v = lsGet(k);
    if (!v) continue;
    try { const s = normalize(JSON.parse(v)); await writeNow(s); return s; } catch (e) {}
  }
  return defaultSave();
}
async function writeNow(save) {
  save.t = Date.now();
  const json = JSON.stringify(save);
  lsSet(FALLBACK_KEY, json); // đồng bộ: không mất dữ liệu khi người chơi đóng app ngay
  const db = await openDb();
  if (db) { try { await tx(db, "readwrite", (s) => s.put(JSON.parse(json), ID)); } catch (e) {} }
}
// Ghi ngay: phần localStorage chạy đồng bộ trong lời gọi này; các giao dịch IndexedDB chạy theo thứ tự tạo
let last = Promise.resolve();
export function persist(save) { return (last = writeNow(save)); }
export const flush = () => last;
export async function wipe() {
  await last;
  const db = await openDb();
  if (db) { try { await tx(db, "readwrite", (s) => { s.delete(VOICE_KEY); return s.delete(ID); }); } catch (e) {} }
  for (const k of [FALLBACK_KEY, ...LEGACY_KEYS]) { try { localStorage.removeItem(k); } catch (e) {} }
}
// Dữ liệu lớn không nằm trong bản lưu tiến độ (bản ghi giọng). kvSet trả về false nếu không ghi được; giá trị null = xóa.
export async function kvGet(k) {
  const db = await openDb();
  try { return db ? await tx(db, "readonly", (s) => s.get(k)) : null; } catch (e) { return null; }
}
export async function kvSet(k, v) {
  const db = await openDb();
  if (!db) return false;
  try { await tx(db, "readwrite", (s) => (v == null ? s.delete(k) : s.put(v, k))); return true; } catch (e) { return false; }
}
