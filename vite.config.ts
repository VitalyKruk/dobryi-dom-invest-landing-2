import { defineConfig } from "vitest/config"

export default defineConfig({
  server: { host: "127.0.0.1", port: 5180 },
  preview: { host: "127.0.0.1", port: 4180 },
  test: { environment: "jsdom" },
})
