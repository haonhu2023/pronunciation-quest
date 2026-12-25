// 🧠 Chấm từng âm vị NGAY TRÊN MÁY: tải mô hình nhận dạng âm vị một lần (~242 MB), sau đó chấm không cần mạng,
// không gửi giọng đi đâu, không giới hạn lượt. Mô hình: facebook/wav2vec2-lv-60-espeak-cv-ft (Apache-2.0), bản ONNX
// nén 4-bit của onnx-community; chạy bằng onnxruntime-web (vendor/ort, MIT). Thuật toán chấm: engine/phone-score.js.
import { t } from "../i18n/index.js";
import { TOKENS, selectLogProbs, assessLogProbs, targetWords } from "../engine/phone-score.js";
import { record } from "./recorder.js";

const REV = "c69750f5043e5e1f8a71ab95dd3b98338c280c92"; // cố định phiên bản trên Hugging Face
export const MODEL_URL = `https://huggingface.co/onnx-community/wav2vec2-lv-60-espeak-cv-ft-ONNX/resolve/${REV}/onnx/model_q4.onnx`;
export const MODEL_MB = 242;
export const CACHE = "pq-model-1"; // sw.js không xóa các cache "pq-model-*" khi lên phiên bản
// Chỉ số trong từ vựng 392 ký hiệu của mô hình cho từng phần tử của TOKENS (cùng thứ tự)
const VOCAB_SIZE = 392;
const VOCAB_IDS = [0, 18, 26, 6, 12, 11, 35, 23, 25, 52, 22, 5, 21, 38, 65, 66, 60, 39, 13, 4, 42, 8, 27, 32, 24, 15, 80, 175, 169,
  243, 61, 30, 17, 10, 14, 16, 36, 9, 33, 20, 7, 50, 41, 59, 170, 67, 40, 19, 49, 207, 29, 34, 46, 136, 63, 58, 43, 44, 37, 100,
  53, 97, 94, 104, 68, 71, 77, 131, 139, 81, 269, 299];
if (VOCAB_IDS.length !== TOKENS.length) throw new Error("VOCAB_IDS lệch TOKENS");

const KEY = "pq-local";
let cfg = { on: false };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} };
let ready = false; // mô hình đã nằm trong bộ nhớ đệm của trình duyệt
let session = null, sessionP = null, ortP = null;

export const supported = () => typeof caches !== "undefined" && typeof WebAssembly !== "undefined" &&
  !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.OfflineAudioContext || window.webkitOfflineAudioContext));

async function cached() {
  // caches.has trước: caches.open sẽ tạo một cache rỗng mỗi lần mở app dù chưa tải mô hình
  try { return (await caches.has(CACHE)) ? await (await caches.open(CACHE)).match(MODEL_URL) : null; } catch (e) { return null; }
}
// Gọi khi mở app: biết mô hình đã tải chưa (để chọn bộ chấm mà không phải chờ)
export async function refresh() { ready = supported() && !!(await cached()); return ready; }

// Tải mô hình về bộ nhớ đệm, báo tiến độ onProgress(đã tải, tổng) theo byte. Hủy bằng signal.
export async function download(onProgress, signal) {
  if (!supported()) throw new Error(t("Trình duyệt này không chạy được bộ chấm trên máy."));
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  try {
    const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
    if (est && est.quota && est.quota - (est.usage || 0) < (MODEL_MB + 30) * 1e6) throw new Error(t("Máy không đủ chỗ trống (cần khoảng {n} MB).", { n: MODEL_MB + 30 }));
  } catch (e) { if (e.message && e.message.includes("MB")) throw e; }
  const res = await fetch(MODEL_URL, { signal, mode: "cors", credentials: "omit" });
  if (!res.ok || !res.body) throw new Error(t("Không tải được mô hình (HTTP {n}).", { n: res.status }));
  const total = +res.headers.get("content-length") || MODEL_MB * 1e6, reader = res.body.getReader(), parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (onProgress) onProgress(got, total);
  }
  if (got < 1e8) throw new Error(t("Tải mô hình không trọn vẹn, hãy thử lại."));
  await (await caches.open(CACHE)).put(MODEL_URL, new Response(new Blob(parts), { headers: { "content-type": "application/octet-stream", "content-length": String(got) } }));
  ready = true;
  cfg.on = true; save();
  return got;
}
export async function remove() {
  session = null; sessionP = null; ready = false; cfg.on = false; save();
  try { await caches.delete(CACHE); } catch (e) {}
}

function loadOrt() {
  if (window.ort) return Promise.resolve(window.ort);
  if (!ortP) ortP = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "vendor/ort/ort.wasm.min.js";
    s.onload = () => (window.ort ? res(window.ort) : rej(new Error("ort")));
    s.onerror = () => { ortP = null; rej(new Error(t("Không nạp được thư viện chạy mô hình."))); };
    document.head.appendChild(s);
  });
  return ortP;
}
// Số luồng: chạy nhiều luồng cần trang được "cách ly" (sw.js thêm COOP/COEP); không có thì chạy 1 luồng (chậm hơn ~3 lần).
export const threads = () => (self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1);
export function warm() {
  if (session) return Promise.resolve(session);
  if (!sessionP) sessionP = (async () => {
    const ort = await loadOrt();
    ort.env.wasm.wasmPaths = new URL("vendor/ort/", document.baseURI).href;
    ort.env.wasm.numThreads = threads();
    const hit = await cached();
    if (!hit) throw new Error(t("Chưa tải mô hình. Vào ⚙️ Cài đặt để tải."));
    const buf = new Uint8Array(await hit.arrayBuffer());
    session = await ort.InferenceSession.create(buf, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
    return session;
  })().catch((e) => { sessionP = null; throw e; });
  return sessionP;
}

// AudioBuffer bất kỳ → Float32Array 16 kHz một kênh, chuẩn hóa (trung bình 0, phương sai 1) như lúc huấn luyện.
export async function to16k(buffer) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const n = Math.max(1, Math.ceil(buffer.duration * 16000)), ctx = new OAC(1, n, 16000);
  const src = ctx.createBufferSource(); src.buffer = buffer; src.connect(ctx.destination); src.start();
  const a = (await ctx.startRendering()).getChannelData(0).slice();
  let m = 0; for (const v of a) m += v; m /= a.length;
  let s = 0; for (const v of a) s += (v - m) ** 2;
  const sd = Math.sqrt(s / a.length + 1e-7);
  for (let i = 0; i < a.length; i++) a[i] = (a[i] - m) / sd;
  return a;
}
// Chạy mô hình trên âm thanh 16 kHz → log-xác suất trên TOKENS (Float32Array T×V) và T.
export async function logProbs(pcm) {
  const s = await warm(), ort = window.ort;
  const out = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", pcm, [1, pcm.length]) });
  const L = out[s.outputNames[0]], [, T, V] = L.dims;
  return { lp: selectLogProbs(L.data, T, V || VOCAB_SIZE, VOCAB_IDS), T };
}

// Ghi âm một lần rồi chấm theo câu mẫu. Trả về giống azure.assess: {json} | {nomatch:true} | {error}
//   onStage("load" | "listen" | "score") để giao diện báo đang làm gì.
export async function assess(text, isSent, onStage = () => {}, ctl = {}) {
  if (!targetWords(text)) return { error: t("Câu này có từ chưa có phiên âm (tên riêng), máy chưa chấm được trên thiết bị.") };
  try {
    if (!session) { onStage("load"); await warm(); }
    ctl.stop = false; // bấm micro lúc đang nạp mô hình thì chưa tính là "dừng"
    onStage("listen");
    const rec = await record({ maxMs: isSent ? 9000 : 4000, silenceMs: 1000, ctl });
    if (ctl.alive && !ctl.alive()) return { nomatch: true }; // đã rời màn: khỏi chấm
    if (!rec.buffer) return { error: t("Không đọc được bản ghi âm trên trình duyệt này.") };
    onStage("score");
    const { lp, T } = await logProbs(await to16k(rec.buffer));
    const json = assessLogProbs(lp, T, text);
    return json ? { json, url: rec.url } : { nomatch: true };
  } catch (e) {
    if (e && e.name === "NotAllowedError") return { error: t("Hãy cho phép micro cho trang này rồi thử lại.") };
    return { error: (e && e.message) || String(e) };
  }
}

export const local = {
  get cfg() { return cfg; },
  set(patch) { Object.assign(cfg, patch); save(); },
  enabled: () => !!cfg.on && ready,
  get ready() { return ready; },
  refresh, download, remove, warm, assess, supported, threads
};
