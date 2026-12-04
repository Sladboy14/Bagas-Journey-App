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
src/features/        # home, projects, about, cv, admin, not-found
src/lib/             # schema zod, format tanggal
src/styles/          # globals.css: token warna, dark mode, print CSS
public/              # favicon, robots.txt, _redirects (Netlify)
```

Aturan singkat: `content/` hanya data (tanpa import React), `features/` untuk halaman + logika,
`components/` untuk potongan UI yang dipakai lintas halaman.

## Yang harus diganti sebelum deploy

1. `src/content/resume.json` — nama, email, pengalaman, pendidikan, skill, sertifikat.
   Bisa diisi lewat editor di `/admin` (lihat bagian berikut). Data divalidasi zod saat build;
   data salah = build gagal, bukan halaman rusak.
2. `src/content/projects.ts` — ganti 3 proyek contoh dengan proyek nyata + angka hasil.
3. `src/content/site.ts` — `url` (domain final), email, tautan sosial.
4. `index.html` — title & description default, `theme-color`.
5. `public/robots.txt` — ganti URL sitemap.
6. `public/favicon.svg` — favicon sendiri.

## Editor isi CV (/admin)

Rute `/admin` adalah formulir untuk mengubah `src/content/resume.json` tanpa menyentuh JSON
secara manual: identitas, ringkasan, pengalaman (+ bullet), pendidikan, keahlian, sertifikat,
bahasa, termasuk tambah/hapus/urutkan entri.

- **Saat `npm run dev`** tombol "Simpan ke file" mengirim POST ke `/__save-resume`, endpoint
  kecil dari plugin `resumeWriter()` di `vite.config.ts` (`apply: 'serve'`, jadi tidak ada di
  build produksi). File ditulis, Vite memuat ulang halaman, perubahan langsung tampil di `/cv`.
- **Di build produksi** tidak ada server: tombol berubah jadi "Unduh resume.json". Timpa file di
  `src/content/resume.json`, lalu commit + deploy ulang.
- Validasi memakai skema zod yang sama dengan build. Isian tidak valid memblokir penyimpanan dan
  ditampilkan sebagai daftar `path + pesan`; skema tetap jadi benteng terakhir saat build.
- Draf disimpan di `localStorage` (debounce 500ms), jadi refresh tidak menghapus pekerjaan yang
  belum disimpan. "Reset" mengembalikan ke isi file yang sedang dipakai.
- `Muat file` menerima `resume.json` lain (mis. hasil unduhan) sebelum disimpan.
- Halaman diberi `noindex, nofollow` dan tidak ditautkan dari navigasi utama.
- Batasannya: `projects.ts` (dipakai halaman proyek + seksi Projects di CV) masih TypeScript,
  belum masuk editor.

## CV ke PDF (format ATS)

Rute `/cv` sengaja dibuat sebagai dokumen ATS, bukan halaman portofolio:

- satu kolom, tanpa foto, ikon, grafik, tabel, atau sidebar
- heading standar berbahasa Inggris (Professional Summary, Core Skills, Work Experience,
  Projects, Education, Certifications, Languages); ubah di `sectionTitles` pada `CvPage.tsx`
- font Arial/Helvetica 10.5pt, teks asli (bisa diparse mesin), tanggal `Feb 2024 - Sekarang`
- A4, margin 15mm/16mm, hasil cetak terverifikasi 1 halaman (253mm dari 267mm area cetak)
- heading tanpa letter-spacing: spasi huruf membuat PDF memecah teks jadi "E D U C AT I O N"
  sehingga parser ATS gagal mengenali seksi
- `basics.phone` sudah didukung skema; isi di `resume.json` kalau ingin ditampilkan

Buka `/cv`, klik "Cetak / Simpan PDF", pilih A4. Kalau isi bertambah dan melewati satu halaman,
padatkan dulu (kurangi bullet proyek) sebelum menambah kertas kedua.

Otomasi berikutnya: script Playwright di CI membuka `/cv` lalu `page.pdf()` -> `public/cv.pdf`.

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
- Endpoint tulis di `vite.config.ts` hanya hidup di dev server dan tanpa autentikasi. Jangan
  dijalankan di mesin/port yang terbuka ke jaringan publik.
