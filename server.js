#!/usr/bin/env node
// Server nhỏ cho Pronunciation Quest (Node >= 18, không cần cài thêm gì).
// - Phục vụ các file tĩnh của game.
// - GET /api/speech-token: đổi key Azure (giữ bí mật trên server) lấy token sống 10 phút cho trình duyệt.
//
// Cách chạy:
//   AZURE_SPEECH_KEY=<key> AZURE_SPEECH_REGION=southeastasia node server.js
//   (PowerShell: $env:AZURE_SPEECH_KEY="<key>"; $env:AZURE_SPEECH_REGION="southeastasia"; node server.js)
// rồi mở http://localhost:8000
//
// Biến môi trường khác:
//   PORT (mặc định 8000), HOST (mặc định 127.0.0.1; đặt 0.0.0.0 để máy khác trong LAN vào được)
//   TOKEN_DAILY_LIMIT: số token tối đa mỗi IP mỗi ngày (mặc định 100)
//   ALLOWED_ORIGIN: khi game chạy ở nơi khác (ví dụ GitHub Pages) và chỉ gọi server này để lấy token,
//                   đặt bằng origin đó, ví dụ https://<user>.github.io
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const PORT = +process.env.PORT || 8000;
const HOST = process.env.HOST || "127.0.0.1";
const KEY = process.env.AZURE_SPEECH_KEY || "";
const REGION = process.env.AZURE_SPEECH_REGION || "";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "";
// Tối đa số token cấp cho mỗi IP mỗi ngày (mỗi token dùng được 10 phút) – chặn lạm dụng làm tốn phí Azure
const TOKEN_DAILY_LIMIT = +process.env.TOKEN_DAILY_LIMIT || 100;
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".mjs": "text/javascript; charset=utf-8", ".wasm": "application/wasm"
};
// Chỉ phục vụ các file này ở gốc, cộng mọi file (đúng đuôi) trong các thư mục dưới
const ROOT_FILES = new Set(["index.html", "guide.html", "guide-en.html", "privacy.html", "pilot.html", "style.css", "sw.js", "manifest.webmanifest"]);
const DIRS = ["src", "icons", "vendor"]; // vendor/ort: thư viện chạy mô hình chấm trên máy

let cache = null; // {token, exp}
async function issueToken() {
  if (cache && Date.now() < cache.exp) return cache.token;
  const r = await fetch(`https://${REGION}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
    method: "POST", headers: { "Ocp-Apim-Subscription-Key": KEY, "Content-Length": "0" }
  });
  if (!r.ok) throw new Error(`Azure issueToken HTTP ${r.status}`);
  const token = await r.text();
  cache = { token, exp: Date.now() + 8 * 60e3 }; // dùng lại trong 8 phút (token sống 10 phút)
  return token;
}

// Giới hạn đơn giản: tối đa 30 lần xin token mỗi phút cho mỗi IP
const hits = new Map();
const limited = (ip) => {
  const now = Date.now(), h = (hits.get(ip) || []).filter((t) => now - t < 60e3);
  h.push(now); hits.set(ip, h);
  return h.length > 30;
};
const daily = new Map(); // ip → {d, n}
export function overDaily(ip, now = Date.now()) {
  const d = new Date(now).toISOString().slice(0, 10), c = daily.get(ip);
  const n = c && c.d === d ? c.n + 1 : 1;
  daily.set(ip, { d, n });
  return n > TOKEN_DAILY_LIMIT;
}

// Trả về đường dẫn tuyệt đối nếu được phép phục vụ, ngược lại null
export function resolveStatic(urlPath) {
  let rel;
  try { rel = decodeURIComponent(urlPath); } catch (e) { return null; }
  rel = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
  if (rel.includes("\0") || rel.split("/").some((seg) => seg === ".." || seg.startsWith("."))) return null;
  const ext = path.extname(rel);
  if (!TYPES[ext]) return null;
  const top = rel.split("/")[0];
  if (!(rel.includes("/") ? DIRS.includes(top) : ROOT_FILES.has(rel))) return null;
  const abs = path.resolve(ROOT, rel);
  return abs.startsWith(ROOT + path.sep) ? abs : null;
}

export const server = http.createServer(async (req, res) => {
  let url;
  try { url = new URL(req.url, "http://x"); } catch (e) { res.writeHead(400); return res.end("Bad request"); } // ví dụ "//": không để lỗi làm sập máy chủ
  if (url.pathname === "/api/speech-token") {
    res.setHeader("Cache-Control", "no-store");
    if (ALLOWED_ORIGIN) { res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN); res.setHeader("Vary", "Origin"); }
    // Chưa cấu hình key: trả 200 + configured:false (không phải lỗi; tránh ghi lỗi mạng ra console khi app tự dò)
    if (!KEY || !REGION) { res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ configured: false, error: "Server chưa cấu hình AZURE_SPEECH_KEY / AZURE_SPEECH_REGION" })); }
    if (limited(req.socket.remoteAddress)) { res.writeHead(429); return res.end(); }
    if (overDaily(req.socket.remoteAddress)) { res.writeHead(429, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ error: "Đã hết lượt chấm Azure hôm nay của thiết bị này" })); }
    try {
      const token = await issueToken();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ token, region: REGION }));
    } catch (e) {
      console.error(e.message);
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Không lấy được token từ Azure" }));
    }
    return;
  }
  const abs = resolveStatic(url.pathname);
  if (!abs) { res.writeHead(404); return res.end("Not found"); }
  fs.readFile(abs, (err, buf) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    const head = { "Content-Type": TYPES[path.extname(abs)], "Cache-Control": "no-cache" };
    // Trang "cách ly" để bộ chấm trên máy chạy nhiều luồng (giống header mà sw.js thêm khi chạy trên GitHub Pages)
    if (abs.endsWith(".html") || abs.includes(`${path.sep}vendor${path.sep}`)) Object.assign(head, { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "credentialless" });
    // Nén chữ (js, css, html…) như GitHub Pages: tải lần đầu nhẹ hơn ~3 lần
    if (/text|json|svg/.test(head["Content-Type"]) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) {
      Object.assign(head, { "Content-Encoding": "gzip", Vary: "Accept-Encoding" });
      return zlib.gzip(buf, (e, z) => { if (e) { res.writeHead(500); return res.end(); } res.writeHead(200, head); res.end(z); });
    }
    res.writeHead(200, head);
    res.end(buf);
  });
});

// Chỉ tự lắng nghe khi chạy trực tiếp (không phải khi test import)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  server.listen(PORT, HOST, () => {
    console.log(`Pronunciation Quest: http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
    console.log(KEY && REGION ? `Azure: bật (region ${REGION})` : "Azure: TẮT (chưa đặt AZURE_SPEECH_KEY / AZURE_SPEECH_REGION) – game dùng nhận dạng của trình duyệt");
  });
}
