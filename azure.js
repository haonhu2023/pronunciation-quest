// Tích hợp Azure Pronunciation Assessment: chấm điểm tới từng âm vị (IPA).
// Hai cách cấu hình (lưu trong trình duyệt):
//   token: URL trả về {token, region}; key nằm trên server (xem server.js). Khuyên dùng.
//   key:   nhập key + region trực tiếp; key lưu trong trình duyệt, chỉ dùng trên máy cá nhân.
(() => {
const SDK_URL = "https://cdn.jsdelivr.net/npm/microsoft-cognitiveservices-speech-sdk@1.53.0/distrib/browser/microsoft.cognitiveservices.speech.sdk.bundle-min.js";
const KEY = "pq-azure";
let cfg = { on: false, mode: "token", tokenUrl: "api/speech-token", key: "", region: "" };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} };

let sdkPromise = null;
function loadSdk() {
  if (window.SpeechSDK) return Promise.resolve(window.SpeechSDK);
  if (!sdkPromise) sdkPromise = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = SDK_URL; s.onload = () => (window.SpeechSDK ? res(window.SpeechSDK) : rej(new Error("SDK không khởi tạo")));
    s.onerror = () => { sdkPromise = null; rej(new Error("Không tải được Azure Speech SDK (kiểm tra mạng)")); };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

let tok = null; // {token, region, exp}
async function getToken(force) {
  if (!force && tok && Date.now() < tok.exp) return tok;
  const r = await fetch(cfg.tokenUrl, { cache: "no-store" });
  if (!r.ok) throw new Error(`Token server trả lỗi ${r.status}`);
  const j = await r.json();
  if (!j.token || !j.region) throw new Error("Token server trả dữ liệu không hợp lệ");
  tok = { token: j.token, region: j.region, exp: Date.now() + 9 * 60e3 }; // token sống 10 phút
  return tok;
}
async function speechConfig(sdk) {
  if (cfg.mode === "key") {
    if (!cfg.key || !cfg.region) throw new Error("Chưa nhập key/region Azure");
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
  if (/401|403|auth/i.test(d)) return "Azure từ chối xác thực: kiểm tra key/region hoặc token server.";
  if (/microphone|NotAllowed|Permission/i.test(d)) return "Hãy cho phép micro cho trang này rồi thử lại.";
  if (/1006|websocket|network/i.test(d)) return "Không kết nối được tới Azure (mạng hoặc region sai).";
  return "Lỗi Azure: " + d.slice(0, 160);
}

// Kiểm tra cấu hình mà không cần ghi âm
async function test() {
  if (cfg.mode === "token") { const t = await getToken(true); return `Đã nhận token (region ${t.region}).`; }
  if (!cfg.key || !cfg.region) throw new Error("Chưa nhập key/region");
  const r = await fetch(`https://${cfg.region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`,
    { method: "POST", headers: { "Ocp-Apim-Subscription-Key": cfg.key } }).catch(() => null);
  if (!r) return "Không kiểm tra trước được (trình duyệt chặn). Hãy thử đọc một từ để kiểm tra.";
  if (!r.ok) throw new Error(`Key/region không hợp lệ (HTTP ${r.status})`);
  return "Key hợp lệ.";
}
// Tự bật nếu trang đang chạy qua server.js có token
async function autodetect() {
  if (cfg.on || cfg.mode !== "token" || location.protocol === "file:" || localStorage.getItem(KEY)) return false;
  try { await getToken(true); cfg.on = true; persist(); return true; } catch (e) { return false; }
}

// ---------- Diễn giải kết quả theo âm vị ----------
const VOWELS = new Set(["i", "iː", "ɪ", "u", "uː", "ʊ", "æ", "ɛ", "e", "ʌ", "ɑ", "ɑː", "ɒ", "ɔ", "ɔː", "ə", "ɝ", "ɚ", "ɜː", "ɜ", "eɪ", "aɪ", "ɔɪ", "aʊ", "oʊ", "o", "a"]);
const isVowel = (p) => VOWELS.has(p) || /^[aeiouæɑɒɔəɛɪʊʌɝɚɜ]/.test(p);
const R = (p) => (p === "ɹ" ? "r" : p);
// Mẹo theo âm vị đích
const TIPS = {
  "θ": "Đặt lưỡi giữa hai răng và thổi hơi, không rung.", "ð": "Lưỡi giữa hai răng, rung cổ họng.",
  "ʃ": "Chu môi ra trước, lưỡi lùi lại, hơi êm như 'suỵt'.", "ʒ": "Như /ʃ/ nhưng rung cổ họng.",
  "tʃ": "Bật hơi t + ʃ liền nhau.", "dʒ": "Như /tʃ/ nhưng rung cổ họng.",
  "s": "Môi bẹt, hơi sắc, không rung.", "z": "Như /s/ nhưng rung cổ họng (đặt tay lên cổ).",
  "l": "Đầu lưỡi chạm chân răng trên, hơi thoát hai bên.", "r": "Cuộn lưỡi lên, không chạm vòm miệng, môi hơi tròn.",
  "n": "Đầu lưỡi chạm chân răng trên, hơi đi qua mũi.", "v": "Răng trên chạm môi dưới, có rung.",
  "w": "Chu tròn môi, không chạm răng.", "f": "Răng trên chạm môi dưới, thổi hơi.",
  "i": "Kéo dài, căng môi như cười.", "iː": "Kéo dài, căng môi như cười.", "ɪ": "Ngắn, thả lỏng.",
  "u": "Kéo dài, chu môi tròn.", "uː": "Kéo dài, chu môi tròn.", "ʊ": "Ngắn, môi thả lỏng.",
  "æ": "Há miệng rộng, kéo khóe môi ngang.", "ɛ": "Há miệng vừa.", "e": "Há miệng vừa.", "ʌ": "Ngắn, miệng mở nhẹ như 'ă'.",
  "t": "Bật nhẹ hơi ở cuối, đừng nuốt.", "d": "Giữ và bật nhẹ /d/.", "k": "Bật nhẹ /k/ ở cuối.", "p": "Bật môi nhẹ ở cuối."
};
const ph = (p) => `/${p}/`;

// Trả về {score, sub:{acc,flu,comp,pros,pron}, words:[{w,acc,type,phs:[{p,acc,got}]}], errs:[{key,msg,word}], phStats:[[p,acc]]}
function interpret(json, isSent) {
  const nb = (json.NBest || [])[0];
  if (!nb) return null;
  const A = nb.PronunciationAssessment || {};
  const sub = { acc: A.AccuracyScore, flu: A.FluencyScore, comp: A.CompletenessScore, pros: A.ProsodyScore, pron: A.PronScore };
  const words = [], errs = [], phStats = [];
  const byKey = new Map(); // gộp cùng một lỗi ở nhiều từ: "think, the"
  const add = (e) => {
    const o = byKey.get(e.key);
    if (!o) { byKey.set(e.key, e); errs.push(e); } else if (e.word && !o.word.split(", ").includes(e.word)) o.word += ", " + e.word;
  };
  for (const w of nb.Words || []) {
    const wa = w.PronunciationAssessment || {};
    const type = wa.ErrorType || "None";
    if (type === "Insertion") continue; // từ thừa người đọc thêm vào
    const phsRaw = w.Phonemes || [];
    const phs = phsRaw.map((x, k) => {
      const pa = x.PronunciationAssessment || {};
      const exp = R(x.Phoneme);
      const cand = (pa.NBestPhonemes || []).map((c) => ({ p: R(c.Phoneme), s: c.Score }));
      const top = cand[0];
      const got = top && top.p !== exp ? top.p : null;
      return { p: exp, acc: Math.round(pa.AccuracyScore ?? 0), got, last: k === phsRaw.length - 1 };
    });
    words.push({ w: w.Word, acc: Math.round(wa.AccuracyScore ?? 0), type, phs });
    if (type === "Omission") { add({ key: "Bỏ sót từ", msg: `Bạn bỏ sót từ “${w.Word}”.`, word: w.Word }); continue; }
    for (const x of phs) {
      phStats.push([x.p, x.acc]);
      if (x.acc >= 60) continue;
      const tip = TIPS[x.p] ? " " + TIPS[x.p] : "";
      if (x.got) add({ key: `${ph(x.p)} → ${ph(x.got)}`, msg: `${ph(x.p)} nghe giống ${ph(x.got)} (điểm ${x.acc}).${tip}`, word: w.Word });
      else if (x.last && !isVowel(x.p)) add({ key: `Bỏ âm cuối ${ph(x.p)}`, msg: `Âm cuối ${ph(x.p)} bị nuốt hoặc quá yếu (điểm ${x.acc}).${tip}`, word: w.Word });
      else add({ key: `${ph(x.p)} chưa chuẩn`, msg: `${ph(x.p)} chưa chuẩn (điểm ${x.acc}).${tip}`, word: w.Word });
    }
  }
  if (isSent && json.NBest[0].Words?.some((w) => (w.PronunciationAssessment?.Feedback?.Prosody?.Intonation?.ErrorTypes || []).includes("Monotone")))
    add({ key: "Đọc đều đều", msg: "Câu đọc đều đều, thiếu lên xuống giọng. Nhấn mạnh từ quan trọng, đừng đọc đều từng tiếng.", word: "" });
  const score = Math.round(isSent ? (sub.pron ?? sub.acc ?? 0) : (sub.acc ?? 0));
  return { score, sub, words, errs: errs.slice(0, 4), phStats };
}

window.AzurePA = {
  get cfg() { return cfg; },
  set(patch) { Object.assign(cfg, patch); tok = null; persist(); },
  enabled: () => !!cfg.on && (cfg.mode === "token" ? !!cfg.tokenUrl : !!(cfg.key && cfg.region)),
  assess, interpret, test, autodetect, loadSdk, isVowel
};
})();
