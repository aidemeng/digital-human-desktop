import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: 'dist/main',
      rollupOptions: {
        external: ['better-sqlite3']
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: 'dist/preload'
    }
  },
  renderer: {
    resolve: {
      alias: {
        '@': resolve('src/renderer'),
        '@components': resolve('src/renderer/components'),
        '@pages': resolve('src/renderer/pages'),
        '@stores': resolve('src/renderer/store'),
        '@utils': resolve('src/renderer/lib/utils'),
        '@api': resolve('src/renderer/lib/api'),
        '@lib': resolve('src/renderer/lib'),
        '@types': resolve('src/renderer/types'),
        '@services': resolve('src/renderer/services'),
        '@i18n': resolve('src/renderer/i18n'),
        '@messages': resolve('src/renderer/messages')
      }
    },
    plugins: [react()],
    build: {
      outDir: 'dist/renderer'
    },
    server: {
      port: 3000
    }
  }
})
