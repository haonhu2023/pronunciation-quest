// Gom mọi câu cần dịch: (1) chuỗi literal trong t("…")/tr("…") ở src/, (2) chuỗi dịch lúc tải module (tx, nội dung thế giới, hồ sơ).
// Dùng: node tools/i18n-keys.mjs [lang]  → in các khóa còn thiếu trong src/i18n/<lang>.js (dạng JSON)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".js") ? [p] : []; });
const SKIP = ["src/i18n/"];

export async function collectKeys(lang = "en") {
  const i18n = await import(pathToFileURL(join(ROOT, "src/i18n/index.js")));
  const files = walk(join(ROOT, "src")).filter((p) => !SKIP.some((s) => p.includes(s)));
  const keys = new Set();
  const RE = /\b(?:t|tr)\(\s*"((?:[^"\\]|\\.)*)"/g;
  for (const p of files) for (const m of readFileSync(p, "utf8").matchAll(RE)) if (i18n.hasVi(m[1])) keys.add(JSON.parse(`"${m[1]}"`));
  // Dịch lúc tải module: chạy ở ngôn ngữ đích với cả hai hồ sơ
  for (const l1 of ["vi", "intl"]) {
    i18n.setLang(lang, l1);
    const q = `?l1=${l1}&lang=${lang}`;
    for (const m of ["src/data/worlds.js", "src/data/profiles.js", "src/data/humor.js", "src/engine/game.js", "src/engine/modes.js", "src/engine/achievements.js", "src/engine/shop.js", "src/engine/league.js",
      "src/engine/analyze.js", "src/engine/azure-interpret.js", "src/engine/voices.js", "src/ui/onboarding.js", "src/ui/mouth.js"]) {
      try { await import(pathToFileURL(join(ROOT, m)) + q); } catch (e) { if (!/document|window|navigator|localStorage/.test(e.message)) throw e; }
    }
  }
  for (const k of i18n.MISSING) keys.add(k);
  // Chuỗi dịch lúc hiển thị từ dữ liệu: tên lỗi, nghĩa câu Tai nạn, tên hồ sơ
  const { SUBS, ERR_KEYS } = await import(pathToFileURL(join(ROOT, "src/engine/analyze.js")));
  // Nội dung thế giới lấy từ bản worlds.js chưa bị bản địa hóa (profiles.js sửa trực tiếp mảng WORLDS khi tải)
  const { ACCIDENTS, WORLDS, TOPICS, USAGE } = await import(pathToFileURL(join(ROOT, "src/data/worlds.js")) + `?raw=${Date.now()}`);
  for (const w of WORLDS) for (const k of ["title", "sounds", "tip", "evidence"]) if (i18n.hasVi(w[k])) keys.add(w[k]);
  for (const d of Object.values(USAGE).flat()) keys.add(d[3]); // vì sao câu sai
  if (lang !== "en") { // nghĩa câu dùng ngay và câu ở "Sửa câu sai": giao diện tiếng Anh không cần
    for (const d of Object.values(TOPICS).flat()) keys.add(d[1]);
    for (const d of Object.values(USAGE).flat()) keys.add(d[2]);
  }
  keys.add("Cấp {n}");
  const { PROFILES } = await import(pathToFileURL(join(ROOT, "src/data/profiles.js")));
  for (const k of [...ERR_KEYS, ...SUBS.map((s) => s[2]), ...ACCIDENTS.flatMap((a) => [a.okVi, a.badVi]), ...Object.values(PROFILES).flatMap((p) => [p.name, ...Object.values(p.evidence || {})])])
    if (i18n.hasVi(k)) keys.add(k);
  return keys;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lang = process.argv[2] || "en";
  const keys = await collectKeys(lang);
  const dict = (await import(pathToFileURL(join(ROOT, `src/i18n/${lang}.js`)))).default;
  const miss = [...keys].filter((k) => !(k in dict));
  console.error(`${keys.size} khóa, thiếu ${miss.length}`);
  console.log(JSON.stringify(miss, null, 1));
}
