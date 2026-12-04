// Identitas situs. Ganti semua nilai TODO sebelum deploy.
export const site = {
  name: 'Bagas',
  role: 'Full-Stack Developer',
  // TODO: ganti dengan domain final (dipakai untuk canonical & Open Graph).
  url: 'https://bagas.example.com',
  description:
    'Portofolio dan CV Bagas, full-stack developer yang membangun antarmuka web cepat, aksesibel, dan mudah dirawat.',
  email: 'hello@bagas.example.com',
  location: 'Jakarta, Indonesia',
  socials: [
    { label: 'GitHub', href: 'https://github.com/bagas' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/bagas' },
  ],
} as const
