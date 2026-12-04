import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import RootLayout from '@/app/RootLayout'
import AboutPage from '@/features/about/AboutPage'
import CvPage from '@/features/cv/CvPage'
import HomePage from '@/features/home/HomePage'
import NotFoundPage from '@/features/not-found/NotFoundPage'
import ProjectDetailPage from '@/features/projects/ProjectDetailPage'
import ProjectsPage from '@/features/projects/ProjectsPage'

// Editor hanya diunduh saat /admin dibuka, bukan ikut bundle pengunjung biasa.
const AdminPage = lazy(() => import('@/features/admin/AdminPage'))

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:slug" element={<ProjectDetailPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="cv" element={<CvPage />} />
        <Route
          path="admin"
          element={
            <Suspense
              fallback={
                <p className="mx-auto max-w-4xl px-5 py-10 text-sm text-muted sm:px-6">
                  Memuat editor...
                </p>
              }
            >
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
