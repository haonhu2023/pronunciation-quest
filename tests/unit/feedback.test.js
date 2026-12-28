// 💬 Góp ý: chữ gửi đi, lúc nào mời, thông tin kèm theo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { feedbackText, wantFeedback, deviceOf, answersOf, issueUrl } from "../../src/engine/feedback.js";
import { defaultSave } from "../../src/engine/storage.js";

test("chỉ gồm câu đã trả lời; chưa trả lời gì thì rỗng", () => {
  assert.equal(feedbackText([["A?", " "], ["B?", ""]], "v1"), "");
  assert.equal(feedbackText([["A?", ""], ["B?", " hay "]], "v1"), "💬 Pronunciation Quest\n\n• B?\nhay\n\n(v1)");
  assert.ok(!feedbackText([["A?", "x"]]).includes("("));
  assert.ok(issueUrl("a & b\nc").endsWith("body=a%20%26%20b%0Ac"));
});
test("mời một lần sau 3 ngày luyện; đếm câu đã làm", () => {
  const s = defaultSave(); s.daylog = [{ answers: 5 }, { answers: 7 }]; assert.equal(wantFeedback(s), false); assert.equal(answersOf(s), 12);
  s.daylog.push({ answers: 1 }); assert.equal(wantFeedback(s), true);
  s.settings.fbAsked = true; assert.equal(wantFeedback(s), false);
});
test("loại máy: chỉ tên chung, không lộ chuỗi userAgent", () => {
  assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36"), "Android · Chrome");
  assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile Safari/604.1"), "iPhone/iPad · Safari");
});
