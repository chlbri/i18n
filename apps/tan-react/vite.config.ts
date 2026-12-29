import type { PlaywrightTestConfig } from '@playwright/test';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defaultExclude, defineConfig } from 'vite-plus';

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const playwright = {
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: false,
  workers: 3,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: BASE_URL,
    browserName: 'chromium',
    trace: 'on',
    screenshot: 'off',
    video: { mode: 'on', size: { width: 1440, height: 1100 } },
    viewport: { width: 1440, height: 1100 },
    deviceScaleFactor: 2,
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: 'dark',
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
  webServer: {
    command: `vp dev --port ${PORT} --strictPort --bypass-lock --host 127.0.0.1`,
    url: `${BASE_URL}/playground`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
} satisfies PlaywrightTestConfig;

export default defineConfig({
  ...playwright,
  server: { port: 3000 },
  resolve: { tsconfigPaths: true },
  test: {
    name: 'playground',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: [...defaultExclude, '**/e2e/**'],
  },
  run: {
    tasks: {
      pretest: {
        command: [
          'vp exec i18n-cli generate --cwd src',
          'app-cli generate --cwd src',
          'vp build',
          'tsc --noEmit',
        ],
        dependsOn: ['@bemedev/i18n#pretest', '@bemedev/i18n-cli#pretest'],
        cache: {
          input: [
            'src/**',
            '!src/i18n.gen.ts',
            '!src/app.gen.ts',
            '!src/routeTree.gen.ts',
            'public/**',
            'package.json',
            'tsconfig.json',
            'vite.config.ts',
            { pattern: 'pnpm-lock.yaml', base: 'workspace' },
            { pattern: 'packages/i18n/lib/**', base: 'workspace' },
            { pattern: 'packages/cli/lib/**', base: 'workspace' },
          ],
          output: [
            '.output/**',
            'src/i18n.gen.ts',
            'src/app.gen.ts',
            'src/routeTree.gen.ts',
          ],
        },
      },
    },
  },
  plugins: [
    tailwindcss(),
    tanstackStart({ srcDirectory: 'src' }),
    viteReact(),
    nitro(),
  ],
});
