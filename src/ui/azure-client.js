// Client Azure trong trình duyệt: tải Speech SDK khi cần, lấy token, ghi âm và chấm.
import { t, t as tr } from "../i18n/index.js";
// Hai cách cấu hình (lưu trong trình duyệt):
//   token: URL trả về {token, region}; key nằm trên server (xem server.js). Khuyên dùng.
//   key:   nhập key + region trực tiếp; key lưu trong trình duyệt, chỉ dùng trên máy cá nhân.
const SDK_URL = "https://cdn.jsdelivr.net/npm/microsoft-cognitiveservices-speech-sdk@1.53.0/distrib/browser/microsoft.cognitiveservices.speech.sdk.bundle-min.js";
const KEY = "pq-azure";
let cfg = { on: false, mode: "token", tokenUrl: "api/speech-token", key: "", region: "" };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} };
const hasSaved = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };

let sdkPromise = null;
function loadSdk() {
  if (window.SpeechSDK) return Promise.resolve(window.SpeechSDK);
  if (!sdkPromise) sdkPromise = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = SDK_URL; s.onload = () => (window.SpeechSDK ? res(window.SpeechSDK) : rej(new Error(t("SDK không khởi tạo"))));
    s.onerror = () => { sdkPromise = null; rej(new Error(t("Không tải được Azure Speech SDK (kiểm tra mạng)"))); };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

let tok = null; // {token, region, exp}
async function getToken(force) {
  if (!force && tok && Date.now() < tok.exp) return tok;
  const r = await fetch(cfg.tokenUrl, { cache: "no-store" });
  if (!r.ok) throw new Error(t("Token server trả lỗi {n}", { n: r.status }));
  const j = await r.json();
  if (j.configured === false) throw new Error(t("Token server chưa cấu hình key Azure"));
  if (!j.token || !j.region) throw new Error(t("Token server trả dữ liệu không hợp lệ"));
  tok = { token: j.token, region: j.region, exp: Date.now() + 9 * 60e3 }; // token sống 10 phút
  return tok;
}
async function speechConfig(sdk) {
  if (cfg.mode === "key") {
    if (!cfg.key || !cfg.region) throw new Error(t("Chưa nhập key/region Azure"));
    return sdk.SpeechConfig.fromSubscription(cfg.key, cfg.region);
  }
  const t = await getToken();
  return sdk.SpeechConfig.fromAuthorizationToken(t.token, t.region);
}

// Ghi âm 1 lần và chấm theo câu mẫu. Trả về {json} | {nomatch:true} | {error}
async function assess(text, isSent) {
  let sdk, sc;
  try { sdk = await loadSdk(); sc = await speechConfig(sdk); } catch (e) { return { error: e.message }; }
  sc.speechRecognitionLanguage = "en-US";
  const pa = new sdk.PronunciationAssessmentConfig(text, sdk.PronunciationAssessmentGradingSystem.HundredMark,
    sdk.PronunciationAssessmentGranularity.Phoneme, true);
  pa.phonemeAlphabet = "IPA";
  pa.nbestPhonemeCount = 5; // để biết âm người học thực sự phát ra
  if (isSent) pa.enableProsodyAssessment = true;
  const reco = new sdk.SpeechRecognizer(sc, sdk.AudioConfig.fromDefaultMicrophoneInput());
  pa.applyTo(reco);
  return new Promise((resolve) => {
    reco.recognizeOnceAsync((r) => {
      try {
        if (r.reason === sdk.ResultReason.RecognizedSpeech)
          resolve({ json: JSON.parse(r.properties.getProperty(sdk.PropertyId.SpeechServiceResponse_JsonResult)) });
        else if (r.reason === sdk.ResultReason.NoMatch) resolve({ nomatch: true });
        else {
          const c = sdk.CancellationDetails.fromResult(r);
          if (/401|403|auth/i.test(c.errorDetails || "")) tok = null;
          resolve({ error: humanError(c.errorDetails) });
        }
      } finally { reco.close(); }
    }, (err) => { reco.close(); resolve({ error: humanError(String(err)) }); });
  });
}
function humanError(d = "") {
  if (/401|403|auth/i.test(d)) return t("Azure từ chối xác thực: kiểm tra key/region hoặc token server.");
  if (/microphone|NotAllowed|Permission/i.test(d)) return t("Hãy cho phép micro cho trang này rồi thử lại.");
  if (/1006|websocket|network/i.test(d)) return t("Không kết nối được tới Azure (mạng hoặc region sai).");
  return t("Lỗi Azure: ") + d.slice(0, 160);
}

// Kiểm tra cấu hình mà không cần ghi âm
async function test() {
  if (cfg.mode === "token") { const t = await getToken(true); return tr("Đã nhận token (region {r}).", { r: t.region }); }
  if (!cfg.key || !cfg.region) throw new Error(t("Chưa nhập key/region"));
  const r = await fetch(`https://${cfg.region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,
    { method: "POST", headers: { "Ocp-Apim-Subscription-Key": cfg.key } }).catch(() => null);
  if (!r) return t("Không kiểm tra trước được (trình duyệt chặn). Hãy thử đọc một từ để kiểm tra.");
  if (!r.ok) throw new Error(t("Key/region không hợp lệ (HTTP {n})", { n: r.status }));
  return t("Key hợp lệ.");
}
// Tự bật nếu trang đang chạy qua server.js có token
async function autodetect() {
  if (cfg.on || cfg.mode !== "token" || location.protocol === "file:" || hasSaved()) return false;
  try { await getToken(true); cfg.on = true; save(); return true; } catch (e) { return false; }
}


export const azure = {
  get cfg() { return cfg; },
  set(patch) { Object.assign(cfg, patch); tok = null; save(); },
  enabled: () => !!cfg.on && (cfg.mode === "token" ? !!cfg.tokenUrl : !!(cfg.key && cfg.region)),
  assess, test, autodetect, loadSdk
};
