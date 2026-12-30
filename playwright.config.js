import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5174'
const apiURL = 'http://127.0.0.1:3002'
const sharedEnv = { ...process.env, VITE_API_BASE_URL: apiURL }

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  expect: {
    timeout: 7_000
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  outputDir: 'test-results',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] }
    }
  ],
  webServer: [
    {
      command: 'node e2e/start-test-api.mjs',
      url: `${apiURL}/members`,
      name: 'JSON Server — database salinan untuk E2E',
      timeout: 30_000,
      reuseExistingServer: false
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5174 --strictPort',
      url: baseURL,
      name: 'Vite — PortoLink E2E',
      timeout: 60_000,
      env: sharedEnv,
      reuseExistingServer: false
    }
  ]
})
