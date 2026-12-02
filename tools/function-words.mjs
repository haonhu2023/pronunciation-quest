// Từ chức năng tiếng Anh: trong câu đọc tự nhiên chúng được đọc NHẸ (dạng yếu). Dùng chung cho build (tools/build-data.mjs)
// và test để kiểm các câu "nhấn câu" không mơ hồ: từ viết HOA (được nhấn) không được thuộc danh sách này,
// từ viết thường (đọc nhẹ) phải thuộc danh sách này. Cố ý KHÔNG đưa vào các từ có thể nhấn tùy nghĩa
// (that, this, there, so, have/do làm động từ chính…) và dạng phủ định (can't, don't… luôn được nhấn).
export const FUNCTION_WORDS = new Set([
  // mạo từ, từ chỉ lượng nhẹ
  "a", "an", "the", "some", "any",
  // giới từ
  "to", "of", "in", "on", "at", "for", "from", "with", "by", "about", "into", "over", "under", "after", "before",
  // đại từ
  "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them", "my", "your", "his", "its", "our", "their",
  // trợ động từ và "to be" dạng khẳng định
  "am", "is", "are", "was", "were", "be", "been", "do", "does", "did", "has", "have", "had", "will", "would", "can", "could", "shall", "should", "must", "may", "might",
  // liên từ đơn giản
  "and", "but", "or", "as", "than", "because"
]);
// Tách câu thành các từ (giữ dấu nháy trong don't, bỏ dấu câu ở hai đầu)
export const tokensOf = (sentence) => String(sentence).split(/\s+/).map((t) => t.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, "")).filter(Boolean);
// Từ viết HOA toàn bộ và dài ≥ 2 ký tự là từ được nhấn ("I", "A" một chữ không tính)
export const isStrongToken = (tok) => tok.length >= 2 && tok === tok.toUpperCase() && /[A-Z]/.test(tok);
