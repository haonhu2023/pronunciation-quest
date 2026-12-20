// v3.18: 🪙 Xu và cửa hàng (engine/shop.js) + xu từ level, rương, nhiệm vụ
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, FREEZE_MAX } from "../../src/engine/game.js";
import { defaultSave, normalize, exportText, parseImport } from "../../src/engine/storage.js";
import * as S from "../../src/engine/shop.js";
import * as P from "../../src/engine/path.js";
import { emit } from "../../src/engine/events.js";
import { ensureQuests } from "../../src/engine/quests.js";
import { dayStr } from "../../src/engine/util.js";

const NOW = Date.parse("2026-12-20T10:00:00Z");
let s;
beforeEach(() => { s = store.save = defaultSave(); });

test("Danh mục: id không trùng, đủ 3 loại, giá dương, tên đã có", () => {
  assert.equal(new Set(S.CATALOG.map((c) => c.id)).size, S.CATALOG.length);
  for (const k of ["outfit", "theme", "item"]) assert.ok(S.CATALOG.some((c) => c.kind === k), k);
  for (const c of S.CATALOG) { assert.ok(c.price > 0 && Number.isInteger(c.price)); assert.ok(c.name && c.icon); }
});

test("Quà chào mừng: một lần; người chơi cũ được thêm theo sao, tối đa 300", () => {
  assert.equal(S.welcome(s, NOW), S.WELCOME_BASE);
  assert.equal(S.welcome(s, NOW), 0, "chỉ một lần");
  const old = defaultSave(); old.path.stars = { 1: 3, 2: 3, 3: 2 };
  assert.equal(S.welcome(old, NOW), S.WELCOME_BASE + 8 * S.WELCOME_PER_STAR);
  const vet = defaultSave(); vet.path.stars = Object.fromEntries(Array.from({ length: 120 }, (_, i) => [i + 1, 3]));
  assert.equal(S.welcome(vet, NOW), S.WELCOME_MAX);
  assert.equal(S.coinsOf(vet), S.WELCOME_MAX);
});

test("Mua: thiếu xu thì không mua được; mua trang phục là đeo ngay; không mua lại", () => {
  assert.deepEqual(S.canBuy(s, "mo_cap"), { ok: false, reason: "coins" });
  assert.equal(S.buy(s, "nope").reason, "unknown");
  S.earn(s, 100);
  const r = S.buy(s, "mo_cap", NOW);
  assert.ok(r.ok);
  assert.equal(S.coinsOf(s), 40);
  assert.equal(S.outfitIcon(s), "🎓");
  assert.deepEqual(S.canBuy(s, "mo_cap"), { ok: false, reason: "owned" });
  assert.equal(s.shop.earned, 100, "earned chỉ tính xu kiếm được");
});

test("Đeo/bỏ: chỉ đeo được món đã mua và đúng loại", () => {
  S.earn(s, 1000);
  S.buy(s, "mo_cap"); S.buy(s, "mo_crown");
  assert.equal(S.outfitIcon(s), "👑", "món mua sau đang đeo");
  assert.equal(S.equip(s, "outfit", "mo_cap"), true);
  assert.equal(S.outfitIcon(s), "🎓");
  assert.equal(S.equip(s, "outfit", "mo_scarf"), false, "chưa mua");
  assert.equal(S.equip(s, "theme", "mo_cap"), false, "sai loại");
  S.equip(s, "outfit", null);
  assert.equal(S.outfitIcon(s), "");
  S.buy(s, "th_sea");
  assert.equal(S.pathTheme(s), "sea");
});

test("Vật phẩm: vé đóng băng cộng vào save.freeze, tối đa như cũ; khiên Boss tối đa 3 và dùng được", () => {
  S.earn(s, 2000);
  for (let k = 0; k < FREEZE_MAX; k++) assert.ok(S.buy(s, "freeze").ok);
  assert.equal(s.freeze, FREEZE_MAX);
  assert.deepEqual(S.canBuy(s, "freeze"), { ok: false, reason: "max" });
  for (let k = 0; k < S.SHIELD_MAX; k++) assert.ok(S.buy(s, "shield").ok);
  assert.equal(S.buy(s, "shield").reason, "max");
  assert.equal(S.useShield(s), 1);
  assert.equal(S.held(s, "shield"), S.SHIELD_MAX - 1);
  s.shop.shield = 0;
  assert.equal(S.useShield(s), 0, "không có thì không thêm");
});

test("Xu từ Đường chinh phục: lần đầu qua + sao mới + rương; chơi lại chỉ được xu phần sao tăng thêm", () => {
  let r = P.finishLevel(s, 1, { avg: 80 }, NOW);              // 2 sao, lần đầu
  assert.equal(r.coins, S.COINS.levelFirst + 2 * S.COINS.perStar);
  r = P.finishLevel(s, 1, { avg: 95 }, NOW);                  // lên 3 sao
  assert.equal(r.coins, S.COINS.perStar);
  r = P.finishLevel(s, 1, { avg: 95 }, NOW);                  // không gì mới
  assert.equal(r.coins, 0);
  assert.equal(P.finishLevel(s, 2, { avg: 40 }, NOW).coins, 0, "không qua thì không có xu");
  for (let k = 2; k <= 4; k++) s.path.stars[k] = 1;
  r = P.finishLevel(s, 5, { avg: 60 }, NOW);
  assert.equal(r.coins, S.COINS.levelFirst + S.COINS.perStar + S.COINS.chest);
  for (let k = 6; k <= 9; k++) s.path.stars[k] = 1;
  r = P.finishLevel(s, 10, { won: true, shields: 1 }, NOW);
  assert.equal(r.coins, S.COINS.levelFirst + S.COINS.perStar + S.COINS.bossChest);
});

test("Xu từ nhiệm vụ và mục tiêu phút", () => {
  const q = ensureQuests(s, dayStr(NOW), "th");
  q.list = [{ id: "record", metric: "record", goal: 1, prog: 0, done: false }, { id: "review", metric: "review", goal: 1, prog: 0, done: false }, { id: "stage", metric: "stage", goal: 1, prog: 0, done: false }];
  let r = emit(s, "record", {}, NOW);
  assert.equal(r.coins, S.COINS.quest);
  emit(s, "review", {}, NOW);
  r = emit(s, "stage", { stars: 1 }, NOW);
  assert.equal(r.coins, S.COINS.quest + S.COINS.allQuests);
  s.settings.goal = 1;
  r = emit(s, "time", { secs: 70 }, NOW);
  assert.equal(r.coins, S.COINS.goal);
  assert.equal(S.coinsOf(s), 3 * S.COINS.quest + S.COINS.allQuests + S.COINS.goal);
});

test("Lưu trữ: xuất/nhập giữ nguyên cửa hàng; normalize bỏ rác", () => {
  S.earn(s, 500); S.buy(s, "mo_cap", NOW); S.buy(s, "shield"); S.welcome(s, NOW);
  assert.deepEqual(parseImport(exportText(s)).shop, s.shop);
  const n = normalize({ shop: { coins: -5, earned: "x", shield: 9, owned: { mo_cap: "2026-12-01", bad: 1 }, equip: [], init: "hôm qua" } }).shop;
  assert.deepEqual(n, { coins: 0, earned: 0, shield: 3, owned: { mo_cap: "2026-12-01" }, equip: {} });
  assert.deepEqual(normalize({}).shop, defaultSave().shop);
});
