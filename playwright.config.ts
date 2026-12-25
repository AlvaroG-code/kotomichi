import { defineConfig } from '@playwright/test';

// Prueba la web compilada (npm run build y npm run build:pruebas antes) con el Chrome instalado.
export default defineConfig({
  testDir: 'tests/web',
  fullyParallel: true,
  workers: 4,
  reporter: 'line',
  outputDir: 'node_modules/.cache/playwright',
  use: { baseURL: 'http://localhost:4322', channel: 'chrome', viewport: { width: 1440, height: 900 } },
  webServer: [
    { command: 'npm run preview -- --port 4322', url: 'http://localhost:4322/', reuseExistingServer: false },
    { command: 'node tests/web/servidor.mjs', url: 'http://localhost:4323/', reuseExistingServer: false },
  ],
});
