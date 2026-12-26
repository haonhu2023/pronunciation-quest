// Nút Quay lại của Android / vuốt cạnh: lùi một màn trong app thay vì thoát. App chỉ có một trang nên tự giữ đúng MỘT
// mục lịch sử "đệm" khi không ở bản đồ: bấm Quay lại sẽ ăn mục đó, ta bấm hộ nút quay lại của màn đang mở.
import { $, app } from "./dom.js";

export function installBack(home) {
  let armed = !!(history.state && history.state.pq); // tải lại trang khi đang có mục đệm
  let dropping = false;                              // đang tự gỡ mục đệm (về bản đồ bằng nút trong app)
  const atHome = () => !!app().querySelector(".world");
  const sync = () => {
    if (dropping) return; // chờ popstate rồi xét lại
    if (atHome()) { if (armed) { dropping = true; history.back(); } }
    else if (!armed) { history.pushState({ pq: 1 }, ""); armed = true; }
  };
  addEventListener("popstate", (e) => {
    armed = !!(e.state && e.state.pq);
    if (dropping) { dropping = false; sync(); return; }
    if (armed || atHome()) { sync(); return; }
    const b = $("#app #bk") || $("#app #back") || $("#app #pmap");
    b ? b.click() : home();
    sync();
  });
  new MutationObserver(sync).observe(app(), { childList: true });
  sync();
}
