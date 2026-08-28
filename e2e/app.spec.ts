import { test, expect, _electron as electron, type ElectronApplication } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const mainEntry = join(__dirname, '..', 'out', 'main', 'index.js')

// Smoke test for the packaged app: boots the real Electron main process
// (built by `pnpm build`, not electron-vite's dev server) and checks the
// window comes up. `--no-sandbox`/`--disable-gpu` avoid CI-runner-specific
// sandbox/GPU failures unrelated to the app itself — see the
// ELECTRON_WSL_GPU_FIX comment in src/main/index.ts for the same class of
// issue on WSL.
let app: ElectronApplication

test.afterEach(async () => {
  await app?.close()
})

test('boots the main window', async () => {
  app = await electron.launch({
    args: ['--no-sandbox', '--disable-gpu', mainEntry]
  })

  const window = await app.firstWindow()
  await window.waitForLoadState('domcontentloaded')

  expect(window.url()).toBeTruthy()
  await expect(window.locator('#root')).toBeAttached()
})
