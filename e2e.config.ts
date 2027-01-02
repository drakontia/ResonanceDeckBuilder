import { web } from "@e2e-dev/web"
import type { E2EConfig } from "e2e"

export default {
  targets: [
    {
      name: "chromium",
      engine: web(),
      app: {
        url: "http://127.0.0.1:3000",
        readyUrl: "http://127.0.0.1:3000/jp",
        permissions: { "clipboard-read": "grant", "clipboard-write": "grant" },
        command: {
          executable: "pnpm",
          args: ["dev", "--hostname", "127.0.0.1", "--port", "3000"],
          startupTimeout: 120_000,
          reuseExisting: true,
          log: ".e2e/logs/app.log",
          env: {
            NEXT_PUBLIC_FIREBASE_API_KEY: "e2e-api-key",
            NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "e2e.firebaseapp.com",
            NEXT_PUBLIC_FIREBASE_PROJECT_ID: "e2e-project",
            NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "e2e.appspot.com",
            NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "1234567890",
            NEXT_PUBLIC_FIREBASE_APP_ID: "1:1234567890:web:e2e",
            NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID: "G-E2E0000000",
            NEXT_PUBLIC_FIREBASE_ANALYTICS_ENABLED: "false",
          },
        },
      },
    },
  ],
  timeout: 60_000,
  workers: 1,
  video: "retain-on-failure",
  reporters: ["list", "junit"],
} satisfies E2EConfig
