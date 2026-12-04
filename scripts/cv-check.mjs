// Gate cetak CV: render rute CV di Chromium headless, ukur tinggi lembar dalam mm,
// lalu cetak PDF dan hitung halamannya. Gagal (exit 1) kalau lebih dari satu halaman.
//
// Pakai: npm run cv:check            (default: satu rute /cv)
//        CV_ROUTES=/cv,/en/cv npm run cv:check
//        CV_CHANNEL=chrome npm run cv:check   (pilih channel browser lain)
//        npm run cv:check -- --json          (keluaran JSON, untuk editor/CI)

import { existsSync } from 'node:fs'
import { preview } from 'vite'
import { chromium } from 'playwright-core'

const A4_HEIGHT_MM = 297
const PAGE_MARGIN_Y_MM = 15 // @page margin 15mm 16mm di globals.css
const PAGE_MARGIN_X_MM = 16
const PRINTABLE_MM = A4_HEIGHT_MM - PAGE_MARGIN_Y_MM * 2 // 267
const PRINTABLE_WIDTH_MM = 210 - PAGE_MARGIN_X_MM * 2 // 178
const PORT = 4179

const routes = (process.env.CV_ROUTES ?? '/cv').split(',').map((route) => route.trim()).filter(Boolean)
const asJson = process.argv.includes('--json')
const channels = [process.env.CV_CHANNEL, 'msedge', 'chrome'].filter(Boolean)

if (!existsSync('dist/index.html')) {
  console.error('dist/index.html tidak ada. Jalankan `npm run build` lebih dulu.')
  process.exit(1)
}

async function launch() {
  let lastError
  for (const channel of channels) {
    try {
      return await chromium.launch({ channel })
    } catch (error) {
      lastError = error
    }
  }
  throw new Error(
    `Tidak bisa membuka Chromium/Edge/Chrome (${channels.join(', ')}). ` +
      `Set CV_CHANNEL ke channel yang terpasang, atau jalankan \`npx playwright install chromium\`.\n` +
      `${lastError?.message ?? ''}`,
  )
}

function countPages(pdf) {
  const text = pdf.toString('latin1')
  const pageObjects = (text.match(/\/Type\s*\/Page[^s]/g) ?? []).length
  if (pageObjects > 0) return pageObjects
  const count = text.match(/\/Count\s+(\d+)/)
  return count ? Number(count[1]) : 0
}

const server = await preview({ preview: { port: PORT, strictPort: false }, logLevel: 'error' })
const baseUrl = (server.resolvedUrls?.local?.[0] ?? `http://localhost:${PORT}/`).replace(/\/$/, '')

let browser
const results = []
let failed = false

try {
  browser = await launch()
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 } })

  for (const route of routes) {
    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' })
    if (!response?.ok()) throw new Error(`${route} mengembalikan HTTP ${response?.status()}`)

    await page.emulateMedia({ media: 'print' })

    // Emulasi print tidak mengubah lebar layout ke lebar kertas, jadi lembar dipaksa
    // selebar area cetak (178 mm) sebelum diukur. Tanpa ini tinggi yang dilaporkan
    // terlalu pendek karena teks masih dilipat pada lebar viewport.
    const sheetMm = await page.evaluate((printableWidthMm) => {
      const sheet = document.querySelector('.cv-sheet')
      if (!sheet) throw new Error('Elemen .cv-sheet tidak ditemukan')

      const probe = document.createElement('div')
      probe.style.cssText = 'position:absolute;width:100mm;height:0;visibility:hidden'
      document.body.appendChild(probe)
      const pxPerMm = probe.getBoundingClientRect().width / 100
      probe.remove()

      const previousWidth = sheet.style.width
      sheet.style.width = `${printableWidthMm}mm`
      const height = sheet.getBoundingClientRect().height / pxPerMm
      sheet.style.width = previousWidth
      return height
    }, PRINTABLE_WIDTH_MM)

    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    const pages = countPages(pdf)
    const heightMm = Math.round(sheetMm * 10) / 10
    const slackMm = Math.round((PRINTABLE_MM - heightMm) * 10) / 10
    const ok = pages === 1 && heightMm <= PRINTABLE_MM

    results.push({ route, pages, heightMm, printableMm: PRINTABLE_MM, slackMm, ok, bytes: pdf.length })
    if (!ok) failed = true
  }
} catch (error) {
  console.error(`cv:check gagal: ${error instanceof Error ? error.message : error}`)
  failed = true
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}

if (asJson) {
  console.log(JSON.stringify({ printableMm: PRINTABLE_MM, results, ok: !failed }, null, 2))
} else {
  console.log(`Area cetak A4: ${A4_HEIGHT_MM} mm - ${PAGE_MARGIN_Y_MM * 2} mm margin = ${PRINTABLE_MM} mm\n`)
  console.log('rute'.padEnd(14), 'halaman'.padStart(8), 'terpakai'.padStart(10), 'sisa'.padStart(8), '  status')
  for (const item of results) {
    console.log(
      item.route.padEnd(14),
      String(item.pages).padStart(8),
      `${item.heightMm} mm`.padStart(10),
      `${item.slackMm} mm`.padStart(8),
      `  ${item.ok ? 'ok' : 'MELEWATI BATAS'}`,
    )
  }
  if (failed) {
    console.log('\nPerbaiki: pangkas konten, atau turunkan margin/line-height/font di .cv-sheet (lihat README).')
  }
}

process.exit(failed ? 1 : 0)
