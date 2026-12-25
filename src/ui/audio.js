// Giọng mẫu (speechSynthesis) và nhận dạng giọng nói của trình duyệt.
import { t } from "../i18n/index.js";
import { azure } from "./azure-client.js";
import { local } from "./local-model.js";
import { toast } from "./dom.js";
import { pickVariant } from "../engine/voices.js";

export const synth = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;
export const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const useAz = () => azure.enabled();
export const canSpeak = () => !!SR || useAz() || local.enabled();

// Đọc mẫu bằng một giọng en-US ổn định (để bắt chước); trả về Promise xong khi đọc hết
// (có hạn chờ để không treo nếu trình duyệt không báo).
export function speak(text, rate = 0.85, opts = {}) {
  if (!synth) { toast(t("Trình duyệt không hỗ trợ đọc mẫu")); return Promise.resolve(); }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate;
  const vs = synth.getVoices();
  const v = opts.voice || vs.find((v) => (v.lang || "").replace("_", "-") === "en-US") || vs.find((v) => v.lang && v.lang.startsWith("en"));
  if (v) { u.voice = v; u.lang = v.lang.replace("_", "-"); } // Android ghi "en_US"
  if (opts.pitch) u.pitch = opts.pitch;
  return new Promise((res) => {
    u.onend = u.onerror = () => res();
    setTimeout(res, 1500 + (text.length * 120) / rate);
    synth.speak(u);
  });
}
// Câu nghe: mỗi lần phát chọn ngẫu nhiên giọng vùng và tốc độ (HVPT). slow: ép tốc độ chậm.
// Ghi nhãn giọng vào phần tử labelEl nếu có.
export function speakVaried(text, { slow = false, labelEl = null } = {}) {
  const v = pickVariant(synth ? synth.getVoices() : []);
  const rate = slow ? 0.5 : v.rate;
  if (labelEl) labelEl.textContent = `🎧 ${slow ? v.label.replace(/ · .*$/, " · " + t("rất chậm")) : v.label}`;
  return speak(text, rate, { voice: v.voice, pitch: v.pitch });
}
// ctl.stop = true: người chơi bấm micro lần nữa để chốt; ctl.alive() trả false (đã rời màn) thì tắt micro ngay.
// Hạn LISTEN_MAX: có trình duyệt không báo kết quả lẫn lỗi, thiếu hạn này thì nút micro kẹt mãi ở "Đang nghe".
const LISTEN_MAX = 20000;
export function listen(ctl = {}) {
  return new Promise((resolve) => {
    const r = new SR();
    r.lang = "en-US"; r.maxAlternatives = 5; r.interimResults = false;
    let done = false;
    const fin = (v) => { if (!done) { done = true; clearInterval(timer); resolve(v); } };
    const end = (how) => { try { r[how](); } catch (e) {} };
    const t0 = Date.now();
    let asked = 0;
    const timer = setInterval(() => {
      const now = Date.now();
      if ((ctl.alive && !ctl.alive()) || now - t0 > LISTEN_MAX || (asked && now - asked > 2500)) { end("abort"); fin({ alts: [] }); }
      else if (ctl.stop && !asked) { asked = now; end("stop"); }
    }, 150);
    r.onresult = (e) => fin({ alts: [...e.results[0]].map((a) => a.transcript) });
    r.onerror = (e) => fin({ error: e.error });
    r.onnomatch = () => fin({ alts: [] });
    r.onend = () => fin({ alts: [] });
    try { r.start(); } catch (e) { fin({ error: "start" }); }
  });
}
