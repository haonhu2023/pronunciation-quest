// Nhận ra trình duyệt NHÚNG trong Facebook, Zalo, TikTok…: micro và nhận dạng giọng nói ở đó thường không dùng được,
// và tiến độ lưu ở đó không sang được Chrome/Safari. Chỉ dựa vào chuỗi userAgent nên có thể sót ứng dụng lạ.
const APPS = [
  [/FBAN\/Messenger|FB_IAB\/(?:MESSENGER|Orca)/i, "Messenger"], [/Instagram/i, "Instagram"], [/FBAN|FBAV|FB_IAB/i, "Facebook"], [/Zalo/i, "Zalo"],
  [/musical_ly|BytedanceWebview|TikTok|\btrill_/i, "TikTok"], [/MicroMessenger/i, "WeChat"], [/\bLine\//, "LINE"], [/KAKAOTALK/i, "KakaoTalk"]
];
// Tên ứng dụng đang nhúng trang; "" = WebView Android không rõ tên; null = trình duyệt thường
export function inAppName(ua = "") {
  const hit = APPS.find(([re]) => re.test(ua));
  return hit ? hit[1] : /Android.*; wv\)/.test(ua) ? "" : null;
}
export const isAndroid = (ua = "") => /Android/i.test(ua);
// Liên kết "intent" để Android mở đúng trang này bằng Chrome; máy không có Chrome thì mở lại bằng địa chỉ thường
export function chromeIntent(href) {
  const u = new URL(href);
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=${u.protocol.slice(0, -1)};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(u.href)};end`;
}
