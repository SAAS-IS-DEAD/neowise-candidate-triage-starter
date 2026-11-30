import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./test/e2e",
  use: { baseURL, browserName: "chromium" },
  webServer: {
    command: "node app/server.mjs",
    env: { HOST: "127.0.0.1", PORT: "4173" },
    url: baseURL,
  },
});
