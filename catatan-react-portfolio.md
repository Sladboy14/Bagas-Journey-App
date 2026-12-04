# Catatan Studi: Website Portofolio + CV dengan React
Disusun Desember 2026. Status: riset, belum ada kode.

## 1. Keputusan arsitektur (paling menentukan)
| Jalur | Kelebihan | Kekurangan | Cocok untuk |
|---|---|---|---|
| Vite + React SPA (client-only) | paling ringan, dev cepat, host statis gratis, kontrol penuh | HTML awal kosong -> SEO/OG lemah, harus prerender sendiri | portfolio pribadi, konten statis |
| React Router framework mode (ssr:false + prerender) | HTML per rute saat build, loader, tetap static hosting | konsep baru (route modules), ekosistem lebih kecil | portfolio yang serius soal SEO |
| Next.js App Router | metadata API, image opt, ISR, ekosistem besar | lebih berat, banyak "magic", paling nyaman di Vercel | butuh blog/CMS/dynamic |
| Astro + pulau React | HTML statis, JS minimal, tercepat | React bukan default, kurang relevan untuk belajar React | konten-heavy |

Rekomendasi: Vite + React + TypeScript + Tailwind untuk v1; prerender head/rute sebagai langkah lanjutan. Naik ke Next.js hanya kalau butuh blog/CMS.

## 2. Versi terkini (registry npm, Des 2026)
react 19.3.1, react-dom 19.3.1, vite 8.4.1, typescript 7.0.2,
tailwindcss 4.3.5 (@tailwindcss/vite), react-router 8.5.3,
vitest 5.1.2, playwright 1.65.2, @react-pdf/renderer 4.9.2.
Catatan: TS 7 baru rilis besar (compiler native); kalau tooling belum semua cocok, pin TS 5.9/6.x.

## 3. Struktur folder yang dianjurkan (hybrid)
```
portfolio/
  content/            # DATA, bukan kode
    resume.json       # JSON Resume schema (sumber tunggal CV)
    site.ts           # nama, url, sosmed, meta default
    projects/*.md     # atau .json bila tidak butuh narasi
  public/             # og-image, favicon, cv.pdf hasil generate
  src/
    app/              # router, providers, layout, error boundary
    components/ui/    # primitif: Button, Card, Section, Tag
    features/         # per domain: hero, projects, experience, cv, contact
    lib/              # seo.ts, schema.ts (zod), format.ts, cn.ts
    styles/           # tokens, globals.css
  scripts/            # generate-cv.ts, prerender.ts, check-links.ts
  tests/              # unit (vitest), e2e (playwright)
```
Aturan: `features/` kalau punya state/logika; `components/ui/` hanya presentasional; `content/` tidak boleh import React.

## 4. Konten sebagai single source of truth
- CV disimpan sekali di `content/resume.json` mengikuti JSON Resume v1.11 (basics, work, education, skills, projects, certificates, languages).
- Validasi dengan zod/ajv saat build -> CI gagal kalau data rusak.
- Render yang sama dipakai untuk: halaman /cv, generator PDF, JSON-LD Person, dan meta description.
- Efek: website dan PDF tidak pernah "drift". Ini pembeda terbesar portfolio yang terlihat profesional.

## 5. CV -> PDF: tiga opsi
| Opsi | Kualitas | Biaya | Catatan |
|---|---|---|---|
| Print CSS (`@media print`, `@page`) | sedang | nol | margin/header browser tidak bisa dikontrol penuh; kontrol page-break manual |
| Playwright/Puppeteer (build/CI) | tinggi | Chromium ~300MB di CI saja | deterministik, pakai CSS asli, hasilkan public/cv.pdf tiap deploy |
| @react-pdf/renderer | tinggi untuk dokumen terstruktur | bundle ~3MB | tulis layout dua kali, flexbox saja (tanpa grid/Tailwind) |
Hindari html2canvas (raster, pecah saat >1 halaman).
Rencana: v1 print CSS di rute /cv; kalau kurang rapi, pindah ke Playwright di GitHub Actions.

## 6. Tahapan pengembangan 0 -> deploy
0. Definisi: target pembaca (recruiter lokal/internasional), role yang dituju, isi wajib, bahasa (ID/EN/bilingual), domain.
1. Riset & desain: 3 referensi, wireframe 5 halaman, design token (warna, tipografi, spacing, radius), tulis konten dulu sebelum styling.
2. Setup: `npm create vite@latest` (react-ts), ESLint+Prettier (atau Biome), Tailwind v4 via plugin Vite, alias `@/`, git init, README.
3. Fondasi: layout+navbar+footer, routing, dark mode (class strategy + localStorage), komponen UI dasar, skip-link & focus ring.
4. Konten: isi resume.json + projects, halaman Home / Projects / Project detail / About / CV / Contact.
5. Fitur: filter tag project, animasi halus dengan `prefers-reduced-motion`, form kontak lewat Formspree/Web3Forms (tanpa backend), i18n bila perlu.
6. Ekspor CV: rute /cv + print stylesheet; verifikasi cetak A4 1-2 halaman.
7. SEO: title/description/canonical/OG per rute (React 19 hoist tag native), sitemap.xml, robots.txt, JSON-LD, og-image 1200x630, prerender build.
8. QA: Lighthouse >=90 semua kategori, axe, navigasi keyboard, 320-1440px, 404, link check.
9. Deploy: push GitHub -> import ke Vercel/Netlify, build `npm run build`, output `dist`, SPA fallback rewrite, custom domain + SSL.
10. Setelah rilis: analytics ringan (Plausible/Umami), Search Console, update konten via PR, review tiap 3 bulan.

## 7. Deploy: perbandingan
| Host | Free tier | Catatan |
|---|---|---|
| Vercel | 100GB/bulan, 1M requests | auto-detect Vite, preview per PR; free = non-komersial |
| Netlify | 300 credits/bulan (hard cap) | Netlify Drop tanpa git, redirects file |
| Cloudflare Pages | bandwidth tak terbatas, 500 build/bln | terbaik untuk traffic tinggi |
| GitHub Pages | 1GB site, 100GB/bln | paling murah, build via Actions, `base` path & rewrite terbatas |
SPA rewrite: Vercel `vercel.json` rewrites; Netlify `_redirects` `/* /index.html 200`; GitHub Pages tidak mendukung -> hash router/prerender.
Domain: beli di registrar, CNAME `www` + A record apex, tunggu propagasi, aktifkan HTTPS.

## 8. Testing & kualitas
- Vitest + Testing Library: resume.json -> semua section wajib muncul, tidak ada field kosong tampil "undefined".
- Playwright: semua rute 200, /cv bisa dicetak, tidak ada console error.
- CI: typecheck, lint, test, build, validasi schema, link check. Gagal = tidak deploy.

## 9. Jebakan umum
- Konten placeholder tidak pernah diganti -> kesan template.
- Animasi berlebihan & bundle besar (import framer-motion penuh, gambar tanpa kompresi/AVIF).
- Font: self-host, subset latin, `font-display: swap`, hindari 4+ weight.
- Kontras rendah & tidak bisa keyboard -> langsung dinilai negatif.
- CV PDF beda layout dengan web -> kehilangan kepercayaan.
- Hash link mati setelah refactor; tidak ada analytics/form feedback.
- Email domain gratisan di CV (pakai domain sendiri).

## 10. Keputusan yang perlu diambil sebelum coding
1. Role target & 3-6 project yang ditampilkan (dengan metrik hasil).
2. Bahasa: ID saja, EN saja, atau bilingual.
3. Data CV: sudah ada PDF/docx? (dipakai sebagai sumber isi resume.json)
4. Host: Vercel (default) / Netlify / Cloudflare / GitHub Pages.
5. Punya domain & akun GitHub? Nama domain memengaruhi branding.
6. Butuh blog/artikel, atau hanya halaman statis?
