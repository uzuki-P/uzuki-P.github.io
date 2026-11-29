import { defineConfig, devices } from "@playwright/test"
export default defineConfig({
  testDir: ".", testMatch: "frames.ts", timeout: 120_000, workers: 1, reporter: "list", outputDir: `${process.env.OUT}/results`,
  use: { baseURL: "http://127.0.0.1:4391", ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  webServer: { command: "bun run dev --port 4391 --strictPort", cwd: "/home/uzuki_p/projects/_sandbox/tabquest-v2", url: "http://127.0.0.1:4391", reuseExistingServer: true, timeout: 120_000 },
})
