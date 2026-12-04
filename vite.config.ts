import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import type { Connect, Plugin } from 'vite'
import { handleLogin, handleLogout, handleSaveRequest, handleSession } from './api/_lib/handlers.ts'

/**
 * Hanya aktif di `vite dev`: menyediakan endpoint /api/auth/* dan /api/save-content
 * dengan validasi sesi cookie HttpOnly agar perilaku dev sama dengan Vercel.
 */
function devAdminApi(): Plugin {
  return {
    name: 'dev-admin-api',
    apply: 'serve',
    configureServer(server) {
      const env = {
        ...loadEnv(server.config.mode, server.config.root, ''),
        ...process.env,
      }

      const handleAuthSession: Connect.NextHandleFunction = (req, res) => {
        handleSession(req, res, 'fs', env)
      }

      const handleAuthLogin: Connect.NextHandleFunction = (req, res) => {
        void handleLogin(req, res, env)
      }

      const handleAuthLogout: Connect.NextHandleFunction = (req, res) => {
        handleLogout(req, res, env)
      }

      const handleDevSave: Connect.NextHandleFunction = (req, res) => {
        void handleSaveRequest(req, res, env, async (data) => {
          const root = server.config.root
          await writeFile(
            resolve(root, 'src/content/resume.json'),
            `${JSON.stringify(data.resume, null, 2)}\n`,
            'utf8',
          )
          await writeFile(
            resolve(root, 'src/content/projects.json'),
            `${JSON.stringify(data.projects, null, 2)}\n`,
            'utf8',
          )
          return {
            status: 200,
            body: {
              mode: 'fs',
              message: 'Tersimpan ke dua file. Halaman dimuat ulang otomatis.',
            },
          }
        })
      }

      server.middlewares.use('/api/auth/session', handleAuthSession)
      server.middlewares.use('/api/auth/login', handleAuthLogin)
      server.middlewares.use('/api/auth/logout', handleAuthLogout)
      server.middlewares.use('/api/save-content', handleDevSave)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devAdminApi()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
})
