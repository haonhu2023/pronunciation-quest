// Trình duyệt nhúng (Facebook, Zalo…) và thẻ xem trước khi chia sẻ link.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { inAppName, chromeIntent } from "../../src/engine/inapp.js";
const A = "Mozilla/5.0 (Linux; Android 14; SM-A546E", K = ") AppleWebKit/537.36 (KHTML, like Gecko)", I = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

test("nhận ra ứng dụng nhúng, không nhầm trình duyệt thường", () => {
  for (const [ua, want] of [
    [`${A}; wv${K} Version/4.0 Chrome/126.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/470.0;]`, "Facebook"],
    [`${A}; wv${K} Version/4.0 Chrome/126.0 Mobile Safari/537.36 [FB_IAB/Orca-Android;FBAV/460.0;]`, "Messenger"],
    [`${I} Mobile/15E148 [FBAN/FBIOS;FBAV/470.0;]`, "Facebook"], [`${I} Mobile/15E148 Instagram 330.0`, "Instagram"],
    [`${A}; wv${K} Version/4.0 Chrome/126.0 Mobile Safari/537.36 Zalo android/12100`, "Zalo"], [`${I} Mobile/15E148 musical_ly_34.0 BytedanceWebview/d8a21c6`, "TikTok"],
    [`${A}; wv${K} Version/4.0 Chrome/126.0 Mobile Safari/537.36`, ""],
    [`${A}${K} Chrome/126.0 Mobile Safari/537.36`, null], [`${I} Version/17.5 Mobile/15E148 Safari/604.1`, null], [`${I} Mobile/15E148`, null],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 Edg/126.0", null]
  ]) assert.equal(inAppName(ua), want, ua);
});
test("liên kết mở Chrome trỏ đúng trang", () => {
  assert.equal(chromeIntent("https://a.io/pq/"), "intent://a.io/pq/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fa.io%2Fpq%2F;end");
});
test("thẻ xem trước khi chia sẻ: đủ mục, ảnh có thật và được đưa lên web", () => {
  const h = readFileSync("index.html", "utf8");
  for (const p of ["title", "description", "url", "image"]) assert.match(h, new RegExp(`property="og:${p}" content="[^"]+"`));
  const img = /og:image" content="https:\/\/haonhu2023\.github\.io\/pronunciation-quest\/([^"]+)"/.exec(h)[1];
  assert.ok(existsSync(img)); assert.ok(readFileSync(img).length < 300000);
  assert.match(readFileSync(".github/workflows/pages.yml", "utf8"), new RegExp(`cp -r .*${img}`));
});
