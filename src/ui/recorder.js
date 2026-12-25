// Ghi âm giọng người chơi để nghe lại và so với giọng mẫu (shadowing).
// Âm thanh chỉ nằm trong bộ nhớ của trang, không gửi đi đâu, và được giải phóng khi sang câu khác.
export const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

let lastUrl = null;
export function release() { if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; } }

// Ghi tới khi: người chơi bấm dừng (ctl.stop = true), rời màn (ctl.alive() trả false), im lặng silenceMs sau khi đã nói, hoặc hết maxMs.
// Trả về {url, buffer, ms}. Lỗi quyền micro ném Error có name "NotAllowedError".
export async function record({ maxMs = 4000, silenceMs = 1200, ctl = {}, onLevel } = {}) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const an = ctx.createAnalyser();
  an.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(an);
  const rec = new MediaRecorder(stream);
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise((r) => (rec.onstop = r));
  rec.start();
  const t0 = performance.now(), buf = new Float32Array(an.fftSize);
  let spoke = false, quietSince = null;
  await new Promise((done) => {
    const tick = () => {
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length), now = performance.now();
      if (onLevel) onLevel(rms);
      if (rms > 0.02) { spoke = true; quietSince = null; }
      else if (spoke) { quietSince = quietSince ?? now; if (now - quietSince > silenceMs) return done(); }
      if (ctl.stop || (ctl.alive && !ctl.alive()) || now - t0 > maxMs) return done();
      setTimeout(tick, 50);
    };
    tick();
  });
  rec.stop();
  await stopped;
  stream.getTracks().forEach((t) => t.stop());
  const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
  let buffer = null;
  try { buffer = await ctx.decodeAudioData(await blob.arrayBuffer()); } catch (e) {}
  ctx.close();
  release();
  lastUrl = URL.createObjectURL(blob);
  return { url: lastUrl, buffer, blob, ms: Math.round(performance.now() - t0) };
}

// Vẽ dạng sóng (đỉnh trên/dưới theo cột) lên canvas
export function drawWave(canvas, buffer, color = "#38bdf8") {
  const dpr = window.devicePixelRatio || 1, w = canvas.clientWidth || 300, h = canvas.clientHeight || 56;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);
  g.clearRect(0, 0, w, h);
  if (!buffer) return false;
  const data = buffer.getChannelData(0), step = Math.max(1, Math.floor(data.length / w));
  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  const scale = peak > 0 ? (h / 2 - 2) / peak : 0;
  g.fillStyle = color;
  for (let x = 0; x < w; x++) {
    let lo = 0, hi = 0;
    for (let i = x * step, end = Math.min(data.length, i + step); i < end; i++) { lo = Math.min(lo, data[i]); hi = Math.max(hi, data[i]); }
    g.fillRect(x, h / 2 - hi * scale, 1, Math.max(1, (hi - lo) * scale));
  }
  return true;
}
