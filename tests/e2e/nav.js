// Đi tới một màn: 3 tab ở menu; "res" (Cơ sở) và "diag" (Kiểm tra) mở từ màn khác.
export async function goTo(page, go) {
  if (go === "res") { await page.locator('nav button[data-go="home"]').click(); await page.locator("#go-res").click(); return; }
  if (go === "diag") { await page.evaluate(() => import("/src/ui/screens.js").then((m) => m.startDiag())); return; }
  await page.locator(`nav button[data-go="${go}"]`).click();
  await page.evaluate(() => document.querySelectorAll("#app details").forEach((d) => (d.open = true))); // mở mọi phần gập
}
