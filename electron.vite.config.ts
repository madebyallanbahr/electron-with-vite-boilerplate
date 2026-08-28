import { resolve } from 'node:path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

// electron-vite builds three independent bundles from one config:
//   main      -> Node/Electron main process   (src/main)
//   preload   -> contextBridge scripts         (src/preload)
//   renderer  -> the web app (React + Pixi)     (src/renderer)
export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@shared': resolve('src/shared'),
        '@main': resolve('src/main')
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@shared': resolve('src/shared')
      }
    },
    build: {
      rollupOptions: {
        // Sandboxed preload scripts (webPreferences.sandbox: true, see
        // src/main/window.ts) cannot load ESM — force CJS output here
        // even though package.json's "type": "module" would otherwise
        // make electron-vite emit .mjs.
        output: {
          format: 'cjs',
          entryFileNames: '[name].js'
        }
      }
    }
  },
  renderer: {
    root: resolve('src/renderer'),
    resolve: {
      alias: {
        '@shared': resolve('src/shared'),
        '@renderer': resolve('src/renderer/src'),
        '@game': resolve('src/renderer/src/game')
      }
    },
    plugins: [react()]
  }
})
