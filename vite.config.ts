import { fileURLToPath, URL } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Connect, Plugin } from 'vite'

/**
 * Hanya aktif di `vite dev`: menerima POST dari /admin berisi { resume, projects }
 * lalu menulis src/content/resume.json dan src/content/projects.json.
 * Tidak ada di build produksi (`apply: 'serve'`).
 */
function contentWriter(): Plugin {
  return {
    name: 'content-writer',
    apply: 'serve',
    configureServer(server) {
      const handler: Connect.NextHandleFunction = (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }

        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', async () => {
          try {
            const data = JSON.parse(body) as { resume?: unknown; projects?: unknown }
            if (!data.resume || typeof data.resume !== 'object' || !Array.isArray(data.projects)) {
              res.statusCode = 400
              res.end('Payload harus berisi resume (objek) dan projects (array)')
              return
            }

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

            res.statusCode = 204
            res.end()
          } catch (error) {
            res.statusCode = 400
            res.end(error instanceof Error ? error.message : 'Gagal menyimpan')
          }
        })
      }

      server.middlewares.use('/__save-content', handler)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), contentWriter()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
})
