import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveStatic, server } from "../../server.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let base;
before(() => new Promise((r) => server.listen(0, "127.0.0.1", () => { base = `http://127.0.0.1:${server.address().port}`; r(); })));
after(() => new Promise((r) => server.close(r)));

test("chỉ phục vụ file của game, chặn đường dẫn lạ", () => {
  assert.ok(resolveStatic("/"));
  assert.ok(resolveStatic("/src/engine/game.js"));
  assert.ok(resolveStatic("/icons/icon-192.png"));
  for (const bad of ["/server.js", "/package.json", "/tests/unit/game.test.js", "/../etc/passwd", "/src/../server.js", "/%2e%2e/server.js", "/.git/config", "/src/.hidden.js", "/RESEARCH.md"])
    assert.equal(resolveStatic(bad), null, bad);
});
test("HTTP: trang chủ, module, manifest đúng kiểu; file lạ 404", async () => {
  const r1 = await fetch(base + "/");
  assert.equal(r1.status, 200);
  assert.match(r1.headers.get("content-type"), /text\/html/);
  assert.match((await fetch(base + "/src/main.js")).headers.get("content-type"), /javascript/);
  assert.match((await fetch(base + "/manifest.webmanifest")).headers.get("content-type"), /manifest/);
  assert.equal((await fetch(base + "/server.js")).status, 404);
});
test("nén gzip khi trình duyệt hỗ trợ, nội dung giữ nguyên; ảnh không nén lại", async () => {
  const r = await fetch(base + "/src/main.js");
  assert.equal(r.headers.get("content-encoding"), "gzip");
  assert.equal(await r.text(), fs.readFileSync(path.join(ROOT, "src/main.js"), "utf8"));
  assert.equal((await fetch(base + "/icons/icon-192.png")).headers.get("content-encoding"), null);
});
test("đường dẫn hỏng (//) trả lỗi, không làm sập máy chủ", async () => {
  const raw = (path) => new Promise((ok, no) => http.get({ host: "127.0.0.1", port: server.address().port, path }, (r) => { r.resume(); ok(r.statusCode); }).on("error", no));
  assert.equal(await raw("//"), 400);
  assert.equal(await raw("/"), 200);
});
test("token: chưa cấu hình key thì báo configured:false (không phải lỗi HTTP)", async () => {
  const r = await fetch(base + "/api/speech-token");
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.configured, false);
  assert.match(j.error, /AZURE_SPEECH_KEY/);
});
test("service worker: danh sách lưu offline khớp với file thật", () => {
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const list = JSON.parse(sw.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1].replace(/,\s*\]/, "]"));
  for (const f of list.filter((f) => f !== "./")) assert.ok(fs.existsSync(path.join(ROOT, f)), `thiếu ${f}`);
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  for (const f of [...walk("src"), ...walk("icons")]) assert.ok(list.includes(f), `sw.js chưa lưu ${f}`);
  // Mọi trang HTML ở thư mục gốc phải được lưu offline, được server.js phục vụ và được chép khi triển khai GitHub Pages
  const pages = fs.readFileSync(path.join(ROOT, ".github/workflows/pages.yml"), "utf8");
  for (const f of fs.readdirSync(ROOT).filter((f) => f.endsWith(".html"))) {
    assert.ok(list.includes(f), `sw.js chưa lưu ${f}`);
    assert.ok(resolveStatic("/" + f), `server.js không phục vụ ${f}`);
    assert.match(pages, new RegExp(`cp -r [^\n]*\\b${f.replace(".", "\\.")}\\b`), `pages.yml chưa chép ${f}`);
  }
});
test("index.html nạp trước đúng các module mà main.js cần (không thiếu, không thừa)", () => {
  const seen = new Set();
  const walk = (f) => { if (seen.has(f)) return; seen.add(f);
    for (const m of fs.readFileSync(path.join(ROOT, f), "utf8").matchAll(/^\s*(?:import|export)[^;"]*?from\s+"(\.[^"]+)"/gm)) walk(path.posix.join(path.posix.dirname(f), m[1])); };
  walk("src/main.js");
  const pre = [...fs.readFileSync(path.join(ROOT, "index.html"), "utf8").matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(pre.sort(), [...seen].sort());
});
test("giới hạn token mỗi IP mỗi ngày (mặc định 100), sang ngày mới thì tính lại", async () => {
  const { overDaily } = await import("../../server.js");
  const day = Date.parse("2026-11-22T10:00:00Z");
  let over = 0;
  for (let i = 0; i < 101; i++) if (overDaily("10.0.0.9", day)) over++;
  assert.equal(over, 1);
  assert.equal(overDaily("10.0.0.9", day + 864e5), false);
  assert.equal(overDaily("10.0.0.10", day), false);
});
