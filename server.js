#!/usr/bin/env node
// Server nhỏ cho Pronunciation Quest (Node >= 18, không cần cài thêm gì).
// - Phục vụ các file tĩnh của game.
// - GET /api/speech-token: đổi key Azure (giữ bí mật trên server) lấy token sống 10 phút cho trình duyệt.
//
// Cách chạy:
//   AZURE_SPEECH_KEY=<key> AZURE_SPEECH_REGION=southeastasia node server.js
//   (PowerShell: $env:AZURE_SPEECH_KEY="<key>"; $env:AZURE_SPEECH_REGION="southeastasia"; node server.js)
// rồi mở http://localhost:8000
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = +process.env.PORT || 8000;
const HOST = process.env.HOST || "127.0.0.1";
const KEY = process.env.AZURE_SPEECH_KEY || "";
const REGION = process.env.AZURE_SPEECH_REGION || "";
const ROOT = __dirname;
const FILES = new Set(["index.html", "app.js", "data.js", "azure.js", "style.css"]);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };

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

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/speech-token") {
    res.setHeader("Cache-Control", "no-store");
    if (!KEY || !REGION) { res.writeHead(503, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ error: "Server chưa cấu hình AZURE_SPEECH_KEY / AZURE_SPEECH_REGION" })); }
    if (limited(req.socket.remoteAddress)) { res.writeHead(429); return res.end(); }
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
  const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  if (!FILES.has(name)) { res.writeHead(404); return res.end("Not found"); }
  fs.readFile(path.join(ROOT, name), (err, buf) => {
    if (err) { res.writeHead(500); return res.end(); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(name)] });
    res.end(buf);
  });
}).listen(PORT, HOST, () => {
  console.log(`Pronunciation Quest: http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
  console.log(KEY && REGION ? `Azure: bật (region ${REGION})` : "Azure: TẮT (chưa đặt AZURE_SPEECH_KEY / AZURE_SPEECH_REGION) – game dùng nhận dạng của trình duyệt");
});
