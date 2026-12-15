// Sơ đồ khẩu hình (mặt cắt nhìn ngang, mặt quay sang phải) vẽ bằng SVG theo tham số.
import { t, tx } from "../i18n/index.js";
// Đây là sơ đồ đơn giản hóa để gợi ý vị trí lưỡi/môi, không phải ảnh giải phẫu chính xác.
// Không đụng tới DOM nên dùng được cả trong test Node.
import { TIPS } from "../engine/azure-interpret.js";

// Dáng lưỡi: thân lưỡi (bx,by), đầu lưỡi (tx,ty); điểm tiếp xúc (cx,cy) nếu lưỡi chạm
const TONGUE = {
  rest: { bx: 108, by: 84, tx: 142, ty: 90 },
  dental: { bx: 112, by: 80, tx: 157, ty: 81, cx: 154, cy: 80 },
  alveolar: { bx: 112, by: 76, tx: 145, ty: 66, cx: 145, cy: 64 },
  lateral: { bx: 110, by: 80, tx: 145, ty: 66, cx: 145, cy: 64 },
  postalveolar: { bx: 114, by: 70, tx: 139, ty: 71, cx: 134, cy: 62 },
  retroflex: { bx: 106, by: 76, tx: 134, ty: 68 },
  velar: { bx: 90, by: 64, tx: 140, ty: 92, cx: 84, cy: 66 },
  highFront: { bx: 120, by: 60, tx: 146, ty: 88 },
  midHighFront: { bx: 117, by: 69, tx: 146, ty: 91 },
  midFront: { bx: 117, by: 79, tx: 146, ty: 94 },
  lowFront: { bx: 116, by: 92, tx: 146, ty: 100 },
  highBack: { bx: 94, by: 60, tx: 140, ty: 93 },
  midHighBack: { bx: 96, by: 70, tx: 140, ty: 94 },
  central: { bx: 104, by: 80, tx: 143, ty: 94 },
  lowBack: { bx: 94, by: 88, tx: 140, ty: 99 }
};
// Âm → tham số. lips: neutral|spread|round|closed|labiodental|open; jaw: độ mở (0..1);
// flow: hiss (xát, hơi thoát liên tục) | stop (bật hơi) | nasal | approx (lướt) | vowel
const P = (name, tongue, lips, jaw, voiced, flow, long = false) => ({ name: t(name), tongue, lips, jaw, voiced, flow, long });
export const PHONES = {
  "θ": P("TH vô thanh (think)", "dental", "neutral", 0.35, false, "hiss"),
  "ð": P("TH hữu thanh (this)", "dental", "neutral", 0.35, true, "hiss"),
  "t": P("/t/ (tea)", "alveolar", "neutral", 0.2, false, "stop"),
  "d": P("/d/ (day)", "alveolar", "neutral", 0.2, true, "stop"),
  "s": P("/s/ (see)", "alveolar", "spread", 0.15, false, "hiss"),
  "z": P("/z/ (zoo)", "alveolar", "spread", 0.15, true, "hiss"),
  "ʃ": P("SH (she)", "postalveolar", "round", 0.2, false, "hiss"),
  "ʒ": P("/ʒ/ (vision)", "postalveolar", "round", 0.2, true, "hiss"),
  "tʃ": P("CH (chair)", "postalveolar", "round", 0.2, false, "stop"),
  "dʒ": P("J (job)", "postalveolar", "round", 0.2, true, "stop"),
  "l": P("/l/ (light)", "lateral", "neutral", 0.3, true, "approx"),
  "r": P("/r/ (right)", "retroflex", "round", 0.3, true, "approx"),
  "n": P("/n/ (night)", "alveolar", "neutral", 0.2, true, "nasal"),
  "m": P("/m/ (man)", "rest", "closed", 0.1, true, "nasal"),
  "ŋ": P("/ŋ/ (sing)", "velar", "neutral", 0.3, true, "nasal"),
  "f": P("/f/ (fan)", "rest", "labiodental", 0.15, false, "hiss"),
  "v": P("/v/ (very)", "rest", "labiodental", 0.15, true, "hiss"),
  "w": P("/w/ (we)", "highBack", "round", 0.15, true, "approx"),
  "b": P("/b/ (bee)", "rest", "closed", 0.1, true, "stop"),
  "p": P("/p/ (pen)", "rest", "closed", 0.1, false, "stop"),
  "k": P("/k/ (cat)", "velar", "neutral", 0.3, false, "stop"),
  "g": P("/g/ (go)", "velar", "neutral", 0.3, true, "stop"),
  "iː": P("/iː/ dài (sheep)", "highFront", "spread", 0.15, true, "vowel", true),
  "ɪ": P("/ɪ/ ngắn (ship)", "midHighFront", "neutral", 0.25, true, "vowel"),
  "e": P("/e/ (bed)", "midFront", "neutral", 0.45, true, "vowel"),
  "æ": P("/æ/ (cat)", "lowFront", "open", 1, true, "vowel"),
  "ʌ": P("/ʌ/ (cup)", "central", "neutral", 0.55, true, "vowel"),
  "ə": P("/ə/ (about)", "central", "neutral", 0.35, true, "vowel"),
  "ɑː": P("/ɑː/ (car)", "lowBack", "open", 0.9, true, "vowel", true),
  "uː": P("/uː/ dài (pool)", "highBack", "round", 0.15, true, "vowel", true),
  "ʊ": P("/ʊ/ ngắn (pull)", "midHighBack", "round", 0.25, true, "vowel")
};
// Ký hiệu Azure / biến thể → ký hiệu trong bảng
const ALIAS = { "i": "iː", "u": "uː", "ɛ": "e", "ɑ": "ɑː", "ɔ": "ɑː", "ɔː": "ɑː", "ɹ": "r", "ɝ": "r", "ɚ": "ə", "ɜː": "ə", "ɜ": "ə", "ɡ": "g" };
export const resolvePhone = (p) => (PHONES[p] ? p : ALIAS[p] && PHONES[ALIAS[p]] ? ALIAS[p] : null);

// Âm trọng tâm hiển thị ở mỗi thế giới
export const FOCUS = {
  final: ["t", "d", "k", "z"], ending: ["t", "d", "z"], cluster: ["s", "t", "r"], lrn: ["l", "r", "n"],
  sh: ["s", "ʃ", "z", "dʒ"], vowel: ["iː", "ɪ", "æ", "ʌ"], vb: ["v", "b", "w", "f", "p"], th: ["θ", "ð", "t", "s"], stress: [], rhythm: [], diph: [], voice: []
};

const FLOW_TEXT = tx({ hiss: "hơi xát liên tục", stop: "chặn rồi bật hơi", nasal: "hơi qua mũi", approx: "lướt, không chặn hơi", vowel: "nguyên âm" });
const LIPS_TEXT = tx({ neutral: "môi tự nhiên", spread: "môi bẹt, kéo ngang", round: "chu môi tròn", closed: "mím môi", labiodental: "răng trên chạm môi dưới", open: "há miệng rộng" });

// Vẽ một sơ đồ. color: màu nhấn (lưỡi). Trả về chuỗi SVG.
export function mouthSVG(sym, { color = "#f472b6", size = 150, label = "" } = {}) {
  const k = resolvePhone(sym);
  if (!k) return "";
  const ph = PHONES[k], tg = TONGUE[ph.tongue], d = ph.jaw * 22; // hàm dưới hạ xuống d px
  const nasal = ph.flow === "nasal";
  // Môi trên / dưới theo dáng môi (vẽ thành khối để dễ thấy môi tròn/bẹt/mím)
  const f = ph.lips === "round" ? 10 : ph.lips === "spread" ? -3 : 0;
  const uy = ph.lips === "closed" ? 80 : ph.lips === "round" ? 76 : 74;
  const ly = ph.lips === "closed" ? 80 : ph.lips === "round" ? 84 + d * 0.5 : 86 + d;
  const upper = `M157 55 Q${173 + f} 56 ${171 + f} ${uy} Q${164 + f} ${uy + 5} 157 ${uy - 1} Z`;
  const lower = ph.lips === "labiodental"
    ? `M150 ${96 + d} Q146 86 152 78 Q160 74 164 82 Q166 ${94 + d} 154 ${100 + d} Z`
    : `M156 ${ly + 1} Q${164 + f} ${ly - 5} ${171 + f} ${ly + 4} Q${170 + f} ${ly + 18} 152 ${ly + 20} Z`;
  // Lưỡi: đi từ gốc lưỡi ở họng lên thân lưỡi rồi tới đầu lưỡi, mặt dưới quay về sàn miệng (hạ theo hàm)
  const ty = tg.ty + (ph.tongue === "dental" || tg.cx ? 0 : d * 0.6), by = tg.by + d * 0.4;
  const tongue = `M74 130 C70 ${by + 18} ${tg.bx - 28} ${by} ${tg.bx} ${by} S${tg.tx - 12} ${ty - 2} ${tg.tx} ${ty}` +
    (ph.tongue === "retroflex" ? ` q-4 6 -10 4` : "") +
    ` Q${tg.tx - 4} ${ty + 8} ${tg.tx - 14} ${ty + 10} Q${tg.bx} ${112 + d} 96 ${126 + d * 0.3} Z`;
  const velum = nasal ? "M78 68 Q70 78 72 92" : "M78 68 Q70 74 64 82";
  const contact = tg.cx ? `<circle cx="${tg.cx}" cy="${tg.cy}" r="4.5" fill="none" stroke="#fbbf24" stroke-width="2"/>` : "";
  const lipContact = ph.lips === "closed" ? `<circle cx="168" cy="80" r="4.5" fill="none" stroke="#fbbf24" stroke-width="2"/>`
    : ph.lips === "labiodental" ? `<circle cx="155" cy="77" r="4.5" fill="none" stroke="#fbbf24" stroke-width="2"/>` : "";
  // Mũi tên luồng hơi
  const arrow = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#38bdf8" stroke-width="2" marker-end="url(#ah)" stroke-dasharray="${ph.flow === "stop" ? "2 3" : "0"}"/>`;
  const air = nasal ? arrow(84, 52, 176, 44) : ph.flow === "vowel" || ph.flow === "approx" ? arrow(150, 88 + d * 0.5, 186, 88 + d * 0.5)
    : arrow(160, ph.lips === "labiodental" ? 76 : 80 + d * 0.3, 190, ph.lips === "labiodental" ? 76 : 80 + d * 0.3);
  const voice = ph.voiced
    ? `<path d="M22 122 l5 -6 l5 6 l5 -6 l5 6 l5 -6" stroke="#4ade80" stroke-width="2.5" fill="none"><title>${t("rung cổ họng")}</title></path>`
    : `<path d="M22 119 h30" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="3 3"><title>${t("không rung")}</title></path>`;
  return `<svg class="mouth" viewBox="0 0 200 160" width="${size}" height="${size * 0.8}" role="img" aria-label="${t("Khẩu hình {p}", { p: ph.name })}">
  <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#38bdf8"/></marker></defs>
  <style>.mt{font:10px system-ui,sans-serif;fill:var(--mut,#94a3b8)}.ln{fill:none;stroke:var(--line,#cbd5e1);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}</style>
  <path class="ln" d="M60 20 Q120 14 160 30 L178 46 Q182 52 172 54 L160 56"/>
  <path class="ln" d="M84 50 Q120 44 170 48" stroke-dasharray="3 4" opacity=".5"/>
  <path class="ln" d="${velum} M78 68 Q112 46 140 56 Q147 59 149 63"/>
  <path d="M148 62 h8 l-1 16 h-5 z" style="fill:var(--teeth,#f1f5f9);stroke:var(--line,#cbd5e1);stroke-width:.6"/>
  <path d="M146 ${96 + d} h8 l-1 -12 h-5 z" style="fill:var(--teeth,#f1f5f9);stroke:var(--line,#cbd5e1);stroke-width:.6"/>
  <path d="${upper}" fill="#e11d48" fill-opacity=".55" stroke="#fda4af" stroke-width="1.5"/>
  <path d="${lower}" fill="#e11d48" fill-opacity=".55" stroke="#fda4af" stroke-width="1.5"/>
  <path class="ln" d="M152 ${(ph.lips === "labiodental" ? 98 : ly + 20) + 0} Q140 ${126 + d} 112 ${134 + d * 0.5} Q90 138 80 150"/>
  <path class="ln" d="M64 82 Q56 104 58 150"/>
  <path d="${tongue}" fill="${color}" fill-opacity=".85" stroke="${color}" stroke-width="1.5"/>
  ${contact}${lipContact}${air}${voice}
  ${label ? `<text x="100" y="12" text-anchor="middle" style="font:700 12px system-ui;fill:var(--text,#f1f5f9)">${label}</text>` : ""}
</svg>`;
}

// Mô tả ngắn bằng chữ đi kèm hình
export function phoneCaption(sym) {
  const k = resolvePhone(sym);
  if (!k) return "";
  const ph = PHONES[k];
  return `${LIPS_TEXT[ph.lips]} · ${FLOW_TEXT[ph.flow]}${ph.voiced ? " · " + t("rung cổ họng") : " · " + t("không rung")}${ph.long ? " · " + t("kéo dài") : ""}`;
}
export const phoneTip = (sym) => TIPS[sym] || TIPS[resolvePhone(sym)] || "";

// Khối so sánh "Âm đúng" và "Bạn đang đọc"
export function compareHTML(target, produced) {
  const card = (sym, title, color) => resolvePhone(sym)
    ? `<figure class="mfig">${mouthSVG(sym, { color, size: 128 })}<figcaption><b>${title} /${sym}/</b><br><small>${phoneCaption(sym)}</small></figcaption></figure>` : "";
  const tip = phoneTip(target);
  return `<div class="mcompare">${card(target, t("Âm đúng"), "#4ade80")}${produced ? card(produced, t("Bạn đang đọc"), "#f87171") : ""}</div>` +
    (tip ? `<div class="sub" style="text-align:left">💡 ${tip}</div>` : "") +
    `<div class="sub mnote">${t("Sơ đồ đơn giản hóa: vòng vàng = chỗ lưỡi/môi chạm, mũi tên = đường hơi.")}</div>`;
}
