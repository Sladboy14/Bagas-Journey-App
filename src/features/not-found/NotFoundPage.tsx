import { Link } from 'react-router'
import { Seo } from '@/components/Seo'

export default function NotFoundPage() {
  return (
    <>
      <Seo title="Halaman tidak ditemukan" description="Halaman yang dicari tidak tersedia." />
      <div className="mx-auto max-w-3xl px-6 py-24">
        <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          Alamatnya mungkin salah ketik, atau halamannya sudah dipindahkan.
        </p>
        <Link to="/" className="btn-primary mt-8">
          Kembali ke beranda
        </Link>
      </div>
    </>
  )
}
