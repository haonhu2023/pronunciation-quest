// Giả lập micro / Azure để test không cần người đọc thật.

// Nhận dạng của trình duyệt: "người Việt" nuốt âm cuối t/d/k/z và đọc TH thành T
export function mockBrowserSR() {
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() {
      const el = document.querySelector(".bigword,.sent");
      let w = el ? el.textContent : "";
      w = w.replace(/th/gi, "t");
      if (!el.classList.contains("sent") && /[tdkz]$/.test(w)) w = w.slice(0, -1);
      setTimeout(() => this.onresult({ results: [[{ transcript: w }]] }), 30);
    }
  };
}
export function noSR() {
  window.SpeechRecognition = window.webkitSpeechRecognition = undefined;
}
// Azure Speech SDK giả: trả JSON đúng định dạng, /θ/ bị đọc thành /t/, âm cuối t/d/k yếu
export function mockAzureSDK() {
  const ph = (w) => { const out = [], s = w.toLowerCase().replace(/[^a-z]/g, ""); for (let i = 0; i < s.length; i++) { if (s.slice(i, i + 2) === "th") { out.push("θ"); i++; } else out.push(s[i]); } return out; };
  const mk = (ref) => ({ NBest: [{ PronunciationAssessment: { AccuracyScore: 68, FluencyScore: 81, CompletenessScore: 100, PronScore: 71 },
    Words: ref.split(/\s+/).filter(Boolean).map((w) => { const ps = ph(w); return { Word: w.replace(/[^\w']/g, ""), PronunciationAssessment: { AccuracyScore: 70, ErrorType: "None" },
      Phonemes: ps.map((x, k) => { let a = 92, nb = [{ Phoneme: x, Score: 90 }];
        if (x === "θ") { a = 30; nb = [{ Phoneme: "t", Score: 85 }]; } else if (k === ps.length - 1 && /[tdk]/.test(x)) a = 35;
        return { Phoneme: x, PronunciationAssessment: { AccuracyScore: a, NBestPhonemes: nb } }; }) }; }) }] });
  window.SpeechSDK = {
    SpeechConfig: { fromAuthorizationToken: () => ({}), fromSubscription: () => ({}) },
    AudioConfig: { fromDefaultMicrophoneInput: () => ({}) },
    PronunciationAssessmentGradingSystem: { HundredMark: 2 }, PronunciationAssessmentGranularity: { Phoneme: 1 },
    PronunciationAssessmentConfig: class { constructor(ref) { this.ref = ref; } applyTo(r) { r.pa = this; } },
    SpeechRecognizer: class { recognizeOnceAsync(ok) { setTimeout(() => ok({ reason: 3, properties: { getProperty: () => JSON.stringify(mk(this.pa.ref)) } }), 30); } close() {} },
    ResultReason: { RecognizedSpeech: 3, NoMatch: 0 }, PropertyId: { SpeechServiceResponse_JsonResult: "json" },
    CancellationDetails: { fromResult: () => ({ errorDetails: "" }) }
  };
}
// Micro giả đọc hoàn hảo (trả đúng chữ đang hiện) hoặc đọc sai hoàn toàn
export function mockPerfectSR() {
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() { const el = document.querySelector(".bigword,.sent"); setTimeout(() => this.onresult({ results: [[{ transcript: el ? el.textContent : "" }]] }), 30); }
  };
}
export function mockGarbageSR() {
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() { setTimeout(() => this.onresult({ results: [[{ transcript: "banana pancake" }]] }), 30); }
  };
}
