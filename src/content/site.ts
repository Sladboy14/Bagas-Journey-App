// Identitas situs. Ganti semua nilai TODO sebelum deploy.
export const site = {
  name: 'Bagas',
  role: 'Full-Stack Developer',
  // TODO: ganti dengan domain final (dipakai untuk canonical & Open Graph).
  url: 'https://bagas.example.com',
  description:
    'Portofolio dan CV Bagas, full-stack developer yang membangun antarmuka web cepat, aksesibel, dan mudah dirawat.',
  email: 'bagas.priambodo2202@gmail.com',
  location: 'Bekasi, Jawa Barat',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Sladboy14' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/bagasprii' },
  ],
} as const
