// Chọn bộ chấm cho từng lần đọc (chấm kết hợp, kiểm soát chi phí Azure).
// Azure (chấm từng âm, tính phí) dùng khi đáng giá nhất; còn lại dùng nhận dạng miễn phí của trình duyệt.
export const WEAK_SKILL = 60;
export const AZURE_MODES = new Set(["diag", "boss", "twister"]);

// Trả về "azure" | "local" | "browser" | "self"
//   azureOn: đã cấu hình Azure · hasSR: trình duyệt có nhận dạng giọng nói · mode: diag|boss|stage|review|…
//   skill: điểm của nhóm lỗi (có thể null) · force: người chơi bấm "Chấm kỹ" · used/limit: lượt Azure hôm nay
//   localOn: đã tải mô hình chấm âm vị trên máy (miễn phí, không giới hạn): thay cho nhận dạng của trình duyệt
export function pickScorer({ azureOn, hasSR, mode, skill, force = false, used = 0, limit = 40, localOn = false }) {
  const quota = azureOn && used < limit;
  if (quota && (force || !hasSR || AZURE_MODES.has(mode) || (skill != null && skill < WEAK_SKILL))) return "azure";
  if (localOn) return "local";
  if (hasSR) return "browser";
  return "self";
}
// Lượt Azure đã dùng hôm nay
export const azureUsed = (save, day) => (save.azure && save.azure.d === day ? save.azure.n : 0);
export function countAzure(save, day) {
  if (!save.azure || save.azure.d !== day) save.azure = { d: day, n: 0 };
  save.azure.n += 1;
  return save.azure.n;
}
