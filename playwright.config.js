import { defineConfig, devices } from "@playwright/test";

const PORT = 8130;
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "off", ...devices["Pixel 7"] },
  webServer: { command: "node server.js", env: { PORT: String(PORT) }, url: `http://127.0.0.1:${PORT}/`, reuseExistingServer: !process.env.CI }
});
