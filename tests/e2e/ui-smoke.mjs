import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'

const PREVIEW_PORT = 4181
const DEV_PORT = 5181
const channels = [process.env.CV_CHANNEL, 'msedge', 'chrome'].filter(Boolean)

if (!existsSync('dist/index.html')) {
  console.error('dist/index.html tidak ada. Jalankan `npm run build` lebih dulu.')
  process.exit(1)
}

async function launchBrowser() {
  let lastError
  for (const channel of channels) {
    try {
      return await chromium.launch({ channel })
    } catch (error) {
      lastError = error
    }
  }
  throw new Error(
    `Tidak bisa membuka browser (${channels.join(', ')}): ${lastError?.message ?? ''}`,
  )
}

function attachRuntimeMonitors(page, errors, shouldIgnore = () => false) {
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text()
      if (shouldIgnore(text)) return
      errors.push(`console.error: ${text}`)
    }
  })
}

async function assertNoOverflowAndSingleH1(page, route, viewportLabel) {
  const result = await page.evaluate(() => {
    const h1Count = document.querySelectorAll('h1').length
    const overflow = document.documentElement.scrollWidth > window.innerWidth
    const viewportMeta = document.querySelector('meta[name="viewport"]')?.getAttribute('content') ?? ''
    return {
      h1Count,
      overflow,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      viewportMeta,
    }
  })

  assert.equal(result.h1Count, 1, `${route} (${viewportLabel}): harus punya tepat 1 <h1>, ditemukan ${result.h1Count}`)
  assert.equal(
    result.overflow,
    false,
    `${route} (${viewportLabel}): horizontal overflow (${result.scrollWidth} > ${result.innerWidth})`,
  )
  assert.equal(
    /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?/i.test(result.viewportMeta),
    false,
    `${route}: meta viewport tidak boleh memblokir zoom`,
  )
}

const previewServer = await preview({
  preview: { port: PREVIEW_PORT, strictPort: false },
  logLevel: 'error',
})
const previewUrl = (
  previewServer.resolvedUrls?.local?.[0] ?? `http://localhost:${PREVIEW_PORT}/`
).replace(/\/$/, '')

const previousAdminPassword = process.env.ADMIN_PASSWORD
process.env.ADMIN_PASSWORD = 'qa-secret-password'

const devServer = await createServer({
  server: { port: DEV_PORT, strictPort: false },
  logLevel: 'error',
})
await devServer.listen()
const devUrl = (
  devServer.resolvedUrls?.local?.[0] ?? `http://localhost:${DEV_PORT}/`
).replace(/\/$/, '')

let browser
const runtimeErrors = []

try {
  browser = await launchBrowser()

  // 1. Cek semua rute publik di hasil build produksi (desktop + mobile)
  const publicRoutes = ['/', '/projects', '/about', '/cv', '/halaman-tidak-ada']
  const viewports = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 375, height: 812 },
  ]

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
    attachRuntimeMonitors(page, runtimeErrors)

    for (const route of publicRoutes) {
      const response = await page.goto(`${previewUrl}${route}`, { waitUntil: 'networkidle' })
      assert.ok(response?.ok(), `${route} mengembalikan status ${response?.status()}`)
      await assertNoOverflowAndSingleH1(page, route, vp.name)
    }

    // Pastikan /admin tidak pernah muncul di navigasi publik
    await page.goto(`${previewUrl}/`, { waitUntil: 'networkidle' })
    const navHrefs = await page
      .locator('nav[aria-label="Navigasi utama"] a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    assert.equal(navHrefs.includes('/admin'), false, 'Navigasi publik tidak boleh menautkan /admin')

    await page.close()
  }

  // 2. Cek navigasi ke detail proyek + ThemeToggle + /cv print media
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  attachRuntimeMonitors(page, runtimeErrors)

  await page.goto(`${previewUrl}/projects`, { waitUntil: 'networkidle' })
  const projectLinks = page.locator('main ul a[href^="/projects/"]')
  const projectCount = await projectLinks.count()
  if (projectCount > 0) {
    const firstProjectHref = await projectLinks.first().getAttribute('href')
    assert.ok(firstProjectHref)
    await page.click(`a[href="${firstProjectHref}"]`)
    await page.waitForURL(`**${firstProjectHref}`)
    await assertNoOverflowAndSingleH1(page, firstProjectHref, 'desktop')
  } else {
    await page.goto(`${previewUrl}/projects/tidak-ada`, { waitUntil: 'networkidle' })
    await page.getByRole('heading', { name: 'Proyek tidak ditemukan' }).waitFor()
    await assertNoOverflowAndSingleH1(page, '/projects/tidak-ada', 'desktop')
  }

  // Toggle theme & cek persistensi
  const toggleBtn = page.getByRole('button', { name: /Aktifkan mode/i })
  await toggleBtn.click()
  const isDarkAfterClick = await page.evaluate(() => ({
    dark: document.documentElement.classList.contains('dark'),
    stored: localStorage.getItem('theme'),
    themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
  }))
  assert.equal(isDarkAfterClick.dark, false)
  assert.equal(isDarkAfterClick.stored, 'light')
  assert.equal(isDarkAfterClick.themeColor, '#fafaf8')

  // Cek /cv dalam print media & heading Bahasa Indonesia
  await page.goto(`${previewUrl}/cv`, { waitUntil: 'networkidle' })
  await page.emulateMedia({ media: 'print' })
  const cvCheck = await page.evaluate(() => {
    const noPrintDisplay = getComputedStyle(document.querySelector('.no-print')).display
    const headings = Array.from(document.querySelectorAll('.cv-sheet h2')).map((h) => h.textContent?.trim())
    return { noPrintDisplay, headings }
  })
  assert.equal(cvCheck.noPrintDisplay, 'none', 'Elemen .no-print harus tersembunyi saat media print')
  for (const expectedHeading of [
    'Ringkasan Profesional',
    'Keahlian Utama',
    'Pengalaman Kerja',
    'Pendidikan',
    'Bahasa',
  ]) {
    assert.ok(cvCheck.headings.includes(expectedHeading), `Heading CV "${expectedHeading}" tidak ditemukan`)
  }
  await page.close()

  // 3. Cek alur autentikasi & UX mobile /admin di dev server (cookie HttpOnly)
  const adminPage = await browser.newPage({ viewport: { width: 375, height: 812 } })
  const adminErrors = []
  let expecting401 = false
  attachRuntimeMonitors(
    adminPage,
    adminErrors,
    (text) => expecting401 && text.includes('401 (Unauthorized)'),
  )

  await adminPage.goto(`${devUrl}/admin`, { waitUntil: 'networkidle' })
  const robotsMeta = await adminPage.locator('meta[name="robots"]').getAttribute('content')
  assert.equal(robotsMeta, 'noindex, nofollow', '/admin harus memiliki meta robots noindex, nofollow')

  await adminPage.getByRole('heading', { name: 'Masuk sebagai Admin' }).waitFor()

  // Web Design Guidelines: font input di mobile >= 16px agar iOS Safari tidak auto-zoom
  const inputFontPx = await adminPage
    .locator('input[name="password"]')
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  assert.ok(inputFontPx >= 16, `Ukuran font input mobile harus >= 16px, terukur ${inputFontPx}px`)

  // Login salah -> alert error
  expecting401 = true
  await adminPage.fill('input[name="password"]', 'password-salah')
  await adminPage.click('button[type="submit"]')
  await adminPage.getByRole('alert').waitFor()
  expecting401 = false

  // Login benar -> editor terbuka + sticky toolbar + logout
  await adminPage.fill('input[name="password"]', 'qa-secret-password')
  await adminPage.click('button[type="submit"]')
  await adminPage.getByText('Admin: admin').waitFor()
  await assertNoOverflowAndSingleH1(adminPage, '/admin', 'mobile')

  // Logout -> kembali ke login gate
  await adminPage.getByRole('button', { name: 'Keluar' }).click()
  await adminPage.getByRole('heading', { name: 'Masuk sebagai Admin' }).waitFor()

  assert.deepEqual(adminErrors, [], `Runtime error di /admin: ${adminErrors.join('; ')}`)
  await adminPage.close()

  assert.deepEqual(runtimeErrors, [], `Runtime error di rute publik: ${runtimeErrors.join('; ')}`)
  console.log('UI Smoke QA: semua rute, tema, print CV, responsif mobile/desktop, dan auth /admin lulus.')
} finally {
  await browser?.close()
  await devServer.close()
  await new Promise((resolve) => previewServer.httpServer.close(resolve))
  if (previousAdminPassword === undefined) {
    delete process.env.ADMIN_PASSWORD
  } else {
    process.env.ADMIN_PASSWORD = previousAdminPassword
  }
}
