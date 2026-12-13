import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  expect: { timeout: 15000 },
  fullyParallel: false,
  workers: 1,
  use: {
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
    launchOptions: {
      args: [
        "--enable-webgl",
        ...(process.env.RICC_WEBGL_BACKEND === "d3d11"
          ? ["--use-angle=d3d11"]
          : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]),
      ],
    },
  },
  webServer: {
    command:
      "pnpm --filter @ricc-replica/replica exec vite preview --host 127.0.0.1 --port 8794 --strictPort",
    url: "http://127.0.0.1:8794/",
    reuseExistingServer: false,
    timeout: 30000,
  },
});
