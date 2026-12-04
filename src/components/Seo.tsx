import { site } from '@/content/site'

type SeoProps = {
  title: string
  description: string
  path?: string
}

/**
 * React 19 memindahkan <title>, <meta>, dan <link> dari komponen ke <head>.
 * Catatan: tag ini tetap disisipkan lewat JavaScript, jadi langkah berikutnya
 * adalah prerender saat build (lihat README).
 */
export function Seo({ title, description, path = '/' }: SeoProps) {
  const canonical = new URL(path, site.url).toString()

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </>
  )
}
