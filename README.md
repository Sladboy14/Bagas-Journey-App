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
  projects.json      # data proyek -> /projects, detail, beranda, seksi Projects di CV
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
2. `src/content/projects.json` — ganti 3 proyek contoh dengan proyek nyata + angka hasil.
   Bisa juga lewat tab Proyek di `/admin`.
3. `src/content/site.ts` — `url` (domain final), email, tautan sosial.
4. `index.html` — title & description default, `theme-color`.
5. `public/robots.txt` — ganti URL sitemap.
6. `public/favicon.svg` — favicon sendiri.

## Editor konten (/admin)

Rute `/admin` mengedit dua sumber data sekaligus tanpa menyentuh JSON secara manual:
`src/content/resume.json` (identitas, ringkasan, pengalaman, pendidikan, keahlian, sertifikat,
bahasa) dan `src/content/projects.json` (slug, judul, ringkasan, stack, pencapaian, isi halaman
detail, tautan, featured). Satu halaman, tiga tab: **CV**, **Proyek**, **JSON mentah**.

- **Saat `npm run dev`** tombol "Simpan ke file" mengirim satu POST berisi
  `{ resume, projects }` ke `/__save-content`, endpoint dari plugin `contentWriter()` di
  `vite.config.ts` (`apply: 'serve'`, jadi tidak ada di build produksi). Dua file ditulis dalam
  satu request, Vite memuat ulang halaman, perubahan langsung tampil di `/projects`, `/cv`, dan
  beranda.
- **Di build produksi** tidak ada server: tombol berubah jadi "Unduh content.json" (satu file
  berisi `resume` + `projects`). Salin masing-masing ke dua file di `src/content/`, lalu commit
  dan deploy ulang.
- Validasi memakai skema yang sama dengan build (`ResumeSchema`, `ProjectsSchema`); slug wajib
  unik dan berformat URL. Isian tidak valid memblokir penyimpanan dan ditampilkan sebagai daftar
  `path + pesan`.
- Tab **JSON mentah** menampilkan satu dokumen `{ "resume": …, "projects": … }` untuk tempel
  massal. Tab ini memuat ulang isi form setiap kali dibuka; suntingan baru berlaku setelah
  "Terapkan", dan JSON rusak ditolak dengan pesan posisi karakter tanpa merusak form.
- Draf disimpan di `localStorage` (debounce 500ms, kunci `content-editor-draft-v2`), jadi refresh
  tidak menghapus pekerjaan yang belum disimpan. "Reset" mengembalikan ke isi file yang dipakai.
- `Muat file` menerima `content.json` hasil unduhan (atau `resume.json` lama). Halaman diberi
  `noindex, nofollow`, tidak ditautkan dari navigasi utama, dan tidak ikut bundle awal — rutenya
  `React.lazy` (chunk terpisah ~23 kB).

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
- `projects.json` divalidasi `ProjectsSchema` di `src/content/index.ts`, sama seperti resume: data
  salah menggagalkan build. Slug proyek jadi bagian URL `/projects/<slug>`, jadi mengubahnya
  memutus tautan lama.
- Endpoint tulis di `vite.config.ts` hanya hidup di dev server dan tanpa autentikasi. Jangan
  dijalankan di mesin/port yang terbuka ke jaringan publik.
