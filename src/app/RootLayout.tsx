import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { ThemeToggle } from '@/components/ThemeToggle'
import { site } from '@/content/site'
import { cn } from '@/lib/format'

// Dihitung sekali di module scope: aman dari re-render dan warning impurity.
const currentYear = new Date().getFullYear()

const navItems = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/projects', label: 'Proyek' },
  { to: '/about', label: 'Tentang' },
  { to: '/cv', label: 'CV' },
]

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#konten"
        className="no-print sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-fg focus:px-3 focus:py-2 focus:text-sm focus:text-bg"
      >
        Lompat ke konten
      </a>

      <ScrollToTop />

      <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur">
        <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3 sm:h-16 sm:grid-cols-[1fr_auto_1fr] sm:px-6 sm:py-0">
          <Link to="/" className="font-mono text-sm tracking-tight">
            {site.name.toLowerCase()}
            <span className="text-accent">.dev</span>
          </Link>

          <nav aria-label="Navigasi utama" className="order-3 col-span-2 w-full sm:order-none sm:col-span-1 sm:w-auto sm:justify-self-center">
            <ul className="flex items-center gap-1 overflow-x-auto text-sm">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex min-h-10 items-center rounded-md px-3 text-muted transition-colors hover:text-fg sm:min-h-9',
                        isActive && 'bg-elev text-fg',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="justify-self-end"><ThemeToggle /></div>
        </div>
      </header>

      <main id="konten" className="flex-1">
        <Outlet />
      </main>

      <footer className="no-print border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {site.name}. Dibangun dengan React dan Tailwind CSS.
          </p>
          <ul className="flex flex-wrap gap-4">
            <li>
              <a className="hover:text-accent" href={`mailto:${site.email}`}>
                Email
              </a>
            </li>
            {site.socials.map((social) => (
              <li key={social.label}>
                <a
                  className="hover:text-accent"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  )
}
