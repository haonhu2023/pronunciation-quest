// Suy ra loại lỗi phát âm từ chữ máy nghe được (nhận dạng của trình duyệt).
import { norm, lev } from "./util.js";
import { t as tr } from "../i18n/index.js";

// [chữ trong từ đích, chữ máy nghe được, nhãn lỗi, lời khuyên]
export const SUBS = [
  ["th", "t", "TH → T", "Đặt lưỡi giữa hai răng và thổi hơi, đừng chạm lưỡi vào lợi như /t/."],
  ["th", "d", "TH → D", "Âm /ð/: lưỡi giữa hai răng và rung cổ họng."],
  ["th", "s", "TH → S", "Thè đầu lưỡi ra giữa răng; /s/ thì lưỡi nằm sau răng."],
  ["th", "f", "TH → F", "Dùng lưỡi chứ không dùng môi dưới."],
  ["th", "z", "TH → Z", "Lưỡi giữa hai răng, không rít như /z/."],
  ["sh", "s", "SH → S", "Chu môi ra trước, lưỡi lùi lại để có âm /ʃ/ êm."],
  ["s", "sh", "S → SH", "Môi bẹt, đầu lưỡi gần chân răng để có /s/ sắc."],
  ["ch", "sh", "CH → SH", "/tʃ/ phải bật hơi (t+ʃ), không chỉ xì hơi."],
  ["j", "ch", "J → CH", "/dʒ/ có rung cổ họng."],
  ["z", "s", "Z → S", "Rung cổ họng khi đọc /z/ (đặt tay lên cổ để kiểm tra)."],
  ["se", "ce", "Z → S", "Chữ -se ở đây đọc /z/, có rung cổ họng."],
  ["s", "z", "S → Z", "/s/ không rung cổ họng."],
  ["r", "l", "R → L", "/r/: cuộn lưỡi, KHÔNG chạm vòm miệng."],
  ["wr", "l", "R → L", "/r/: cuộn lưỡi, KHÔNG chạm vòm miệng."],
  ["l", "r", "L → R", "/l/: đầu lưỡi chạm chân răng trên."],
  ["l", "n", "L → N", "/l/: hơi đi qua hai bên lưỡi, không qua mũi."],
  ["n", "l", "N → L", "/n/: hơi đi qua mũi."],
  ["kn", "l", "N → L", "/n/: hơi đi qua mũi."],
  ["v", "w", "V → W", "Răng trên chạm môi dưới cho /v/."],
  ["v", "b", "V → B", "/v/ là âm xát: răng trên chạm môi dưới, không mím môi."],
  ["w", "v", "W → V", "/w/: chu tròn môi, răng KHÔNG chạm môi."],
  ["v", "f", "V → F", "/v/ có rung cổ họng, /f/ thì không."],
  ["f", "p", "F → P", "/f/: răng trên chạm môi dưới và thổi hơi liên tục, không mím môi bật ra như /p/."],
  ["p", "f", "P → F", "/p/: mím hai môi rồi bật hơi."],
  ["p", "b", "P → B", "/p/ đầu từ bật mạnh hơi, không rung cổ họng (để tờ giấy trước miệng sẽ rung)."],
  ["b", "p", "B → P", "/b/ có rung cổ họng, bật nhẹ."],
  ["ee", "i", "Nguyên âm dài → ngắn", "Kéo dài /iː/, căng môi như cười."],
  ["ea", "i", "Nguyên âm dài → ngắn", "Kéo dài /iː/, căng môi như cười."],
  ["i", "ee", "Nguyên âm ngắn → dài", "/ɪ/ ngắn và thả lỏng."],
  // Nguyên âm đôi bị đọc thành nguyên âm đơn (wait → wet, coat → cot) và /ɜː/ bị đọc thành nguyên âm khác (bird → bud)
  ["ai", "e", "Nguyên âm đôi → đơn", "Nguyên âm đôi là MỘT âm trượt: kéo từ /e/ lên /ɪ/, đừng dừng giữa chừng."],
  ["ate", "et", "Nguyên âm đôi → đơn", "Nguyên âm đôi là MỘT âm trượt: kéo từ /e/ lên /ɪ/, đừng dừng giữa chừng."],
  ["ite", "it", "Nguyên âm đôi → đơn", "/aɪ/ trượt từ /a/ lên /ɪ/, kéo dài hơn /ɪ/ ngắn."],
  ["ime", "im", "Nguyên âm đôi → đơn", "/aɪ/ trượt từ /a/ lên /ɪ/, kéo dài hơn /ɪ/ ngắn."],
  ["oa", "o", "Nguyên âm đôi → đơn", "/oʊ/ trượt từ /o/ tròn môi sang /ʊ/, không dừng ở /ɑː/."],
  ["ope", "op", "Nguyên âm đôi → đơn", "/oʊ/ trượt từ /o/ tròn môi sang /ʊ/, không dừng ở /ɑː/."],
  ["ote", "ot", "Nguyên âm đôi → đơn", "/oʊ/ trượt từ /o/ tròn môi sang /ʊ/, không dừng ở /ɑː/."],
  ["ou", "u", "Nguyên âm đôi → đơn", "/aʊ/ trượt từ /a/ sang /ʊ/, môi tròn dần."],
  ["irl", "ull", "/ɜː/ → nguyên âm khác", "/ɜː/: môi thả lỏng, lưỡi ở giữa miệng, kéo dài; không chu môi."],
  ["wor", "wal", "/ɜː/ → nguyên âm khác", "/ɜː/: môi thả lỏng, không chu môi như /ɔː/ (work ≠ walk)."],
  ["ir", "u", "/ɜː/ → nguyên âm khác", "/ɜː/: môi thả lỏng, lưỡi ở giữa miệng, kéo dài; không chu môi như /ɔː/."],
  ["ur", "o", "/ɜː/ → nguyên âm khác", "/ɜː/: môi thả lỏng, lưỡi ở giữa miệng, kéo dài."],
  ["ir", "or", "/ɜː/ → nguyên âm khác", "/ɜː/: môi thả lỏng, không chu môi như /ɔː/ (shirt ≠ short)."],
  ["ir", "a", "/ɜː/ → nguyên âm khác", "/ɜː/: miệng khép vừa, không há rộng như /æ/."],
  ["ur", "ar", "/ɜː/ → nguyên âm khác", "/ɜː/: lưỡi giữa miệng, không kéo thấp xuống như /ɑː/."],
  ["i", "ea", "Nguyên âm ngắn → dài", "/ɪ/ ngắn và thả lỏng."],
  ["oo", "u", "Nguyên âm dài → ngắn", "Kéo dài /uː/, chu môi tròn."],
  ["u", "oo", "Nguyên âm ngắn → dài", "/ʊ/ ngắn, môi thả lỏng."],
  ["a", "e", "/æ/ → /e/", "Há miệng rộng hơn cho /æ/."],
  ["e", "a", "/e/ → /æ/", "Há miệng vừa phải cho /e/."],
  ["a", "u", "/æ/ → /ʌ/", "/æ/ há rộng, kéo khóe môi ngang."],
  ["u", "a", "/ʌ/ → /æ/", "/ʌ/ ngắn, miệng mở nhẹ."]
].map(([a, b, k, tip]) => [a, b, k, tr(tip)]);
// Các khóa lỗi cố định (lưu trong dữ liệu, dịch khi hiển thị)
export const ERR_KEYS = ["Bỏ âm cuối", "Bỏ đuôi -ed", "Bỏ đuôi -s", "Thêm /s/ thừa", "-ed đọc thành /ɪd/", "Chèn nguyên âm vào cụm",
  "Bỏ phụ âm trong cụm", "Sai trọng âm", "Bỏ sót từ", "Đọc đều đều", "Ngắt hơi sai chỗ", "Nhấn nhầm từ chức năng", "Bỏ nhấn từ nội dung", "Nguyên âm đôi → đơn", "/ɜː/ → nguyên âm khác", "Âm cuối hữu thanh → vô thanh", "Âm cuối vô thanh → hữu thanh"];
// Tên lỗi để hiển thị (khóa lỗi lưu trong dữ liệu luôn là tiếng Việt)
export function errName(key = "") {
  let m = key.match(/^Bỏ âm cuối (\/.+\/)$/);
  if (m) return tr("Bỏ âm cuối {p}", { p: m[1] });
  m = key.match(/^(\/.+\/) chưa chuẩn$/);
  if (m) return tr("{p} chưa chuẩn", { p: m[1] });
  return tr(key);
}
const VOW = "aeiou";
// Âm cuối hữu thanh ↔ vô thanh theo chính tả: [đuôi hữu thanh, đuôi vô thanh] (bag → "back", seed → "seat", rise → "rice", ride → "right")
const VOICE_ENDS = [["b", "p"], ["be", "pe"], ["d", "t"], ["de", "te"], ["de", "ght"], ["d", "ght"], ["g", "ck"], ["g", "k"], ["ve", "f"], ["ve", "fe"],
  ["ze", "ce"], ["se", "ce"], ["s", "ce"], ["zz", "s"], ["z", "s"], ["dge", "tch"], ["ge", "ch"]];
// "dev": đích hữu thanh, máy nghe vô thanh; "voi": ngược lại. Cho lệch 1 chữ ở phần trước (wide → "white") nhưng đuôi phải khớp
// Cặp chỉ khác cách viết nguyên âm hoặc cả từ, không suy ra được từ đuôi chữ: [hữu thanh, vô thanh]
const VOICE_WORDS = [["lose", "loose"], ["eyes", "ice"], ["peas", "piece"], ["prize", "price"], ["plays", "place"], ["his", "hiss"], ["code", "coat"], ["seize", "cease"], ["rode", "wrote"], ["knees", "niece"]];
export function finalVoicing(t, h) {
  for (const [v, u] of VOICE_WORDS) { if (t === v && h === u) return "dev"; if (t === u && h === v) return "voi"; }
  const near = (c, end) => c === h || (c.length >= 3 && h.endsWith(end) && lev(c, h) <= 1);
  for (const [v, u] of VOICE_ENDS) {
    if (/^[gk]/.test(v + u) && /n[gk]$/.test(t)) continue; // "ng", "nk" là âm mũi /ŋ/ (thing, think), không phải /g/ cuối
    if (t.endsWith(v) && t.length > v.length && near(t.slice(0, -v.length) + u, u)) return "dev";
    if (t.endsWith(u) && t.length > u.length && near(t.slice(0, -u.length) + v, v)) return "voi";
  }
  return null;
}
export function analyze(target, heard) {
  const t = norm(target), h = norm(heard);
  if (!t || !h || t === h) return null;
  // "mouth" → "mout" không phải bỏ âm cuối "h": th/sh/ch là MỘT âm, đây là lỗi thay âm (TH → T) xử lý ở dưới
  const splitsDigraph = t.length === h.length + 1 && t.endsWith("h") && /[tsc]$/.test(h);
  // Bỏ "e" câm (bike → "bik", home → "hom"): máy nghe ra nguyên âm NGẮN thay cho nguyên âm đôi/dài, không phải bỏ âm cuối
  if (t === h + "e" && /[aeiou][^aeiouwy]$/.test(h)) {
    const key = /[aio]/.test(h[h.length - 2]) ? "Nguyên âm đôi → đơn" : "Nguyên âm dài → ngắn";
    return { key, msg: tr("Lỗi {key}: máy nghe thành “{h}”. {tip}", { key: tr(key), h, tip: tr("Chữ e câm ở cuối làm nguyên âm đọc dài hoặc trượt (bike /aɪ/, home /oʊ/, cake /eɪ/), đừng đọc thành âm ngắn.") }) };
  }
  // "e" cuối là chữ câm (bite → "bit"), "w/y" sau nguyên âm là một phần nguyên âm đôi (now → "no"): đó không phải bỏ âm cuối, để các luật bên dưới xử lý
  if (t.startsWith(h) && h.length >= 2 && !splitsDigraph && t.slice(h.length) !== "e" && !(/^[wy]$/.test(t.slice(h.length)) && /[aeiou]$/.test(h))) {
    const lost = t.slice(h.length);
    if (/^(e?d)$/.test(lost)) return { key: "Bỏ đuôi -ed", msg: tr("Bạn bỏ mất đuôi -ed. Đọc rõ /t/, /d/ hoặc /ɪd/ ở cuối.") };
    if (/^(e?s)$/.test(lost)) return { key: "Bỏ đuôi -s", msg: tr("Bạn bỏ mất đuôi -s. Giữ âm /s/, /z/ hoặc /ɪz/ ở cuối.") };
    return { key: "Bỏ âm cuối", msg: tr("Bạn bỏ mất âm cuối “{lost}”. Bật nhẹ hoặc giữ âm cuối thật rõ.", { lost }), lost };
  }
  if (h === t + "s" || h === t + "es") return { key: "Thêm /s/ thừa", msg: tr("Bạn thêm âm /s/ thừa ở cuối từ.") };
  if (/ed$/.test(t) && (h === t.slice(0, -2) + "id" || h === t.slice(0, -1) + "id" || h === t.slice(0, -2) + "ead"))
    return { key: "-ed đọc thành /ɪd/", msg: tr("Đuôi -ed ở đây không đọc /ɪd/. Chỉ đọc /ɪd/ sau t, d.") };
  const fv = finalVoicing(t, h);
  if (fv === "dev") return { key: "Âm cuối hữu thanh → vô thanh", msg: tr("Lỗi {key}: máy nghe thành “{h}”. {tip}", { key: tr("Âm cuối hữu thanh → vô thanh"), h,
    tip: tr("Âm cuối /b d g v z/ vẫn rung nhẹ cổ họng; kéo dài nguyên âm phía trước (bag dài hơn back).") }) };
  if (fv === "voi") return { key: "Âm cuối vô thanh → hữu thanh", msg: tr("Lỗi {key}: máy nghe thành “{h}”. {tip}", { key: tr("Âm cuối vô thanh → hữu thanh"), h,
    tip: tr("Âm cuối /p t k f s/ không rung; đọc nguyên âm phía trước ngắn, gọn (seat ngắn hơn seed).") }) };
  // Thử thay thế âm: lần 1 khớp chính xác, lần 2 cho lệch 1 ký tự (vì máy ghi chính tả: she → "see", very → "berry")
  const subs = (tol) => {
    for (const [a, b, key, tip] of SUBS) {
      if (tol && a.length === 1 && b.length === 1 && VOW.includes(a)) continue; // tránh khớp bừa nguyên âm
      let p = t.indexOf(a);
      while (p !== -1) {
        const c = t.slice(0, p) + b + t.slice(p + a.length);
        if (c === h || (tol && c.length >= 2 && h.length >= 2 && lev(c, h) <= tol)) return { key, msg: tr("Lỗi {key}: máy nghe thành “{h}”. {tip}", { key: tr(key), h, tip }) };
        p = t.indexOf(a, p + 1);
      }
    }
    return null;
  };
  const exact = subs(0);
  if (exact) return exact;
  const groups = (s) => (s.match(/[aeiouy]+/g) || []).length;
  const epen = { key: "Chèn nguyên âm vào cụm", msg: tr("Bạn chèn thêm nguyên âm vào cụm phụ âm (kiểu sport → support). Ghép các phụ âm sát nhau, không thêm 'ơ'.") };
  for (let i = 0; i < h.length; i++) if (VOW.includes(h[i]) && !(i === h.length - 1 && h[i] === "e") && h.slice(0, i) + h.slice(i + 1) === t) return epen;
  for (let i = 0; i < t.length; i++)
    if (!VOW.includes(t[i]) && !(/[wy]/.test(t[i]) && i > 0 && VOW.includes(t[i - 1])) && t.slice(0, i) + t.slice(i + 1) === h)
      return { key: "Bỏ phụ âm trong cụm", msg: tr("Bạn bỏ mất phụ âm “{c}”. Đọc đủ từng phụ âm trong cụm.", { c: t[i] }) };
  const fuzzy = subs(1);
  if (fuzzy) return fuzzy;
  // Khung phụ âm: máy ghi chính tả khác (vote → "boat", coffee → "copy") nhưng phụ âm khớp sau khi thay đúng một loại phụ âm
  const skel = (s) => s.replace(/[aeiouy]+/g, "").replace(/(.)\1+/g, "$1");
  const hs = skel(h);
  if (hs.length >= 2 && skel(t) !== hs) for (const [a, b, key, tip] of SUBS) {
    if (VOW.includes(a[0]) || VOW.includes(b[0]) || !t.includes(a)) continue;
    if (skel(t.split(a).join(b)) === hs) return { key, msg: tr("Lỗi {key}: máy nghe thành “{h}”. {tip}", { key: tr(key), h, tip }) };
  }
  // Âm cuối bị nuốt nhưng máy viết thành từ đồng âm (seat → "see", bike → "buy")
  const base = t.length > 3 ? t.replace(/e$/, "") : t; // bỏ "e" câm: bike → bik
  const m = base.match(/[^aeiouy]+$/);
  const stem = m ? base.slice(0, -m[0].length) : "";
  if (m && stem && h.length < t.length && !h.endsWith(m[0]) && lev(stem, h) <= (h.length >= 3 ? 2 : 1))
    return { key: "Bỏ âm cuối", msg: tr("Có vẻ bạn bỏ mất âm cuối “{lost}” (máy nghe thành “{h}”). Bật nhẹ hoặc giữ âm cuối thật rõ.", { lost: m[0], h }), lost: m[0] };
  if (h.length > t.length && groups(h) > groups(t) && lev(h, t) <= 2) return epen;
  return null;
}
