import { fileURLToPath, URL } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Connect, Plugin } from 'vite'

/**
 * Hanya aktif di `vite dev`: menerima POST dari /admin dan menulis ulang
 * src/content/resume.json. Tidak ada di build produksi.
 */
function resumeWriter(): Plugin {
  return {
    name: 'resume-writer',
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
            const data = JSON.parse(body)
            const target = resolve(server.config.root, 'src/content/resume.json')
            await writeFile(target, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
            res.statusCode = 204
            res.end()
          } catch (error) {
            res.statusCode = 400
            res.end(error instanceof Error ? error.message : 'Gagal menyimpan')
          }
        })
      }

      server.middlewares.use('/__save-resume', handler)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), resumeWriter()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
})
