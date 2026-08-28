import { rmSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const electronDir = resolve(__dirname, '../node_modules/electron')
const distDir = resolve(electronDir, 'dist')
const pathTxt = resolve(electronDir, 'path.txt')

if (!existsSync(electronDir)) {
  console.error('node_modules/electron not found — run `pnpm install` first.')
  process.exit(1)
}

rmSync(distDir, { recursive: true, force: true })
rmSync(pathTxt, { force: true })

const result = spawnSync(process.execPath, [resolve(electronDir, 'install.js')], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ELECTRON_INSTALL_PLATFORM: 'win32',
    ELECTRON_INSTALL_ARCH: 'x64'
  }
})

process.exit(result.status ?? 1)
