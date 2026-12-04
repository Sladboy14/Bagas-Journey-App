# Bagas Journey Project

Portofolio + CV satu sumber data. Dibangun dengan React 19, Vite 8, TypeScript, dan Tailwind CSS v4.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build ke dist/
npm run preview    # cek hasil build di http://localhost:4173
npm run lint       # oxlint
```

## Struktur

```
src/content/
  resume.json        # data CV (schema JSON Resume) -> web, CV, PDF
  projects.ts        # data proyek (dipakai halaman proyek + CV)
  site.ts            # nama, domain, email, sosial
src/app/             # App (rute) + RootLayout (header/footer)
src/components/      # Seo, ThemeToggle
src/features/        # home, projects, about, cv, not-found
src/lib/             # schema zod, format tanggal
src/styles/          # globals.css: token warna, dark mode, print CSS
public/              # favicon, robots.txt, _redirects (Netlify)
```

Aturan singkat: `content/` hanya data (tanpa import React), `features/` untuk halaman + logika,
`components/` untuk potongan UI yang dipakai lintas halaman.

## Yang harus diganti sebelum deploy

1. `src/content/resume.json` — nama, email, pengalaman, pendidikan, skill, sertifikat.
   Data divalidasi zod saat build; data salah = build gagal, bukan halaman rusak.
2. `src/content/projects.ts` — ganti 3 proyek contoh dengan proyek nyata + angka hasil.
3. `src/content/site.ts` — `url` (domain final), email, tautan sosial.
4. `index.html` — title & description default, `theme-color`.
5. `public/robots.txt` — ganti URL sitemap.
6. `public/favicon.svg` — favicon sendiri.

## CV ke PDF

Buka `/cv`, klik "Cetak / Simpan PDF", pilih A4. Print CSS sudah menghilangkan navbar/footer,
memaksa hitam-putih, dan mencegah potongan antar seksi.

Kalau hasil cetak browser kurang rapi, langkah berikutnya adalah script Playwright di CI
yang membuka `/cv` lalu `page.pdf()` -> `public/cv.pdf`. Opsi lain: `@react-pdf/renderer`
(perlu menulis ulang layout, tidak bisa pakai Tailwind).

## Deploy

Vercel (paling cepat):
1. Push ke GitHub.
2. Import repo di vercel.com -> framework terdeteksi Vite -> build `npm run build`, output `dist`.
3. `vercel.json` sudah berisi rewrite SPA supaya refresh di `/projects/...` tidak 404.

Netlify: build `npm run build`, publish `dist`, `public/_redirects` sudah menangani rewrite.
GitHub Pages: butuh GitHub Actions dan `base` di `vite.config.ts`; rewrite SPA tidak didukung,
jadi pakai hash router atau prerender lebih dulu.

Setelah live: ganti `site.url`, daftarkan domain, lalu submit sitemap di Google Search Console.

## Langkah berikutnya (belum dikerjakan)

- Prerender tiap rute saat build supaya tag SEO/OG ada di HTML awal, bukan hanya setelah JS jalan.
- `sitemap.xml` otomatis dari daftar rute.
- og-image 1200x630 di `public/`.
- Vitest + Testing Library (render resume -> semua seksi muncul) dan Playwright smoke test.
- Halaman 404 statis untuk hosting yang tidak mendukung rewrite.
- Analytics ringan (Plausible/Umami) kalau dibutuhkan.

## Catatan teknis

- Tailwind v4 memakai `@tailwindcss/vite` dan token warna di `globals.css`
  (`--bg`, `--fg`, `--muted`, `--line`, `--accent`), dipetakan lewat `@theme inline`.
- Dark mode berbasis class `.dark` di `<html>`, disetel sebelum paint oleh script kecil di `index.html`.
- `zod` ikut ke bundle karena validasi berjalan di browser. Kalau ukuran bundle jadi masalah,
  pindahkan validasi ke script build dan buang import zod dari `src/content/index.ts`.
- TypeScript 7 menghapus `baseUrl`; alias `@/*` memakai `paths` relatif terhadap `tsconfig.app.json`.
