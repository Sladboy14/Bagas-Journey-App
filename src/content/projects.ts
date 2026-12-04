// Sumber tunggal data proyek: dipakai halaman Proyek, detail, dan CV.
// TODO: ganti dengan proyek nyata + angka hasil yang bisa diverifikasi.
export type Project = {
  slug: string
  title: string
  subtitle: string
  year: string
  role: string
  stack: string[]
  summary: string
  highlights: string[]
  body: string[]
  links: { live?: string; repo?: string }
  featured?: boolean
}

export const projects: Project[] = [
  {
    slug: 'dashboard-penjualan',
    title: 'Dashboard Penjualan',
    subtitle: 'Aplikasi internal untuk memantau penjualan harian',
    year: '2025',
    role: 'Frontend Developer',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'REST API'],
    summary:
      'Dashboard yang menggantikan rekap manual di spreadsheet. Data disajikan per cabang, dengan filter periode dan ekspor CSV.',
    highlights: [
      'Waktu penyusunan laporan turun dari 2 jam menjadi di bawah 5 menit.',
      'Tabel 10.000 baris tetap responsif lewat virtualisasi.',
      'Lighthouse 98 untuk performa dan aksesibilitas.',
    ],
    body: [
      'Sebelumnya tim operasional merekap penjualan dari tiga sumber berbeda setiap pagi. Prosesnya rawan salah dan memakan waktu.',
      'Saya membangun antarmuka React dengan filter periode, ringkasan per cabang, dan ekspor CSV. Data diambil dari REST API internal dengan cache di sisi klien.',
      'Bagian tersulit bukan tampilannya, tapi menjaga tabel tetap ringan. Virtualisasi baris dan memoization komponen membuat scroll tetap mulus di perangkat kantor yang spesifikasinya rendah.',
    ],
    links: { repo: 'https://github.com/bagas' },
    featured: true,
  },
  {
    slug: 'katalog-produk',
    title: 'Katalog Produk UMKM',
    subtitle: 'Situs katalog ringan untuk penjual lokal',
    year: '2024',
    role: 'Full-Stack Developer',
    stack: ['React', 'Vite', 'Node.js', 'PostgreSQL'],
    summary:
      'Katalog produk yang bisa dibuka cepat di jaringan lambat, dengan panel admin sederhana untuk pemilik toko.',
    highlights: [
      'Halaman utama selesai dimuat di bawah 1,5 detik pada 3G lambat.',
      'Pemilik toko bisa menambah produk tanpa bantuan developer.',
    ],
    body: [
      'Banyak UMKM menjual lewat media sosial, tetapi katalognya sulit dicari dan tidak bisa dibagikan rapi.',
      'Saya membuat situs katalog dengan gambar terkompresi, pemuatan bertahap, dan panel admin minimal untuk mengelola produk serta stok.',
      'Fokusnya sederhana: cepat dibuka, mudah dipakai di ponsel, dan tidak membebani pemilik toko dengan istilah teknis.',
    ],
    links: { live: 'https://example.com', repo: 'https://github.com/bagas' },
    featured: true,
  },
  {
    slug: 'latihan-aksesibilitas',
    title: 'Audit Aksesibilitas',
    subtitle: 'Perbaikan aksesibilitas pada aplikasi web kampus',
    year: '2024',
    role: 'Frontend Developer',
    stack: ['React', 'axe-core', 'Playwright'],
    summary:
      'Audit dan perbaikan aksesibilitas: navigasi keyboard, kontras warna, dan struktur heading.',
    highlights: [
      'Pelanggaran axe turun dari 47 menjadi 0 pada halaman utama.',
      'Seluruh alur pendaftaran bisa diselesaikan hanya dengan keyboard.',
    ],
    body: [
      'Aplikasi pendaftaran mahasiswa sering dikeluhkan karena tidak bisa dipakai tanpa mouse.',
      'Saya memetakan masalah dengan axe dan uji manual keyboard, lalu memperbaiki urutan fokus, label form, dan kontras warna.',
      'Perbaikannya kecil-kecil, tetapi dampaknya besar: alur yang sama kini selesai lebih cepat untuk semua orang, bukan hanya pengguna pembaca layar.',
    ],
    links: {},
    featured: false,
  },
]
