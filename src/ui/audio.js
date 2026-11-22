// Giọng mẫu (speechSynthesis) và nhận dạng giọng nói của trình duyệt.
import { azure } from "./azure-client.js";
import { toast } from "./dom.js";

export const synth = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;
export const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const useAz = () => azure.enabled();
export const canSpeak = () => !!SR || useAz();

export function speak(text, rate = 0.85) {
  if (!synth) return toast("Trình duyệt không hỗ trợ đọc mẫu");
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate;
  const vs = synth.getVoices();
  const v = vs.find((v) => v.lang === "en-US") || vs.find((v) => v.lang && v.lang.startsWith("en"));
  if (v) u.voice = v;
  synth.speak(u);
}
export function listen() {
  return new Promise((resolve) => {
    const r = new SR();
    r.lang = "en-US"; r.maxAlternatives = 5; r.interimResults = false;
    let done = false;
    const fin = (v) => { if (!done) { done = true; resolve(v); } };
    r.onresult = (e) => fin({ alts: [...e.results[0]].map((a) => a.transcript) });
    r.onerror = (e) => fin({ error: e.error });
    r.onnomatch = () => fin({ alts: [] });
    r.onend = () => fin({ alts: [] });
    try { r.start(); } catch (e) { fin({ error: "start" }); }
  });
}
