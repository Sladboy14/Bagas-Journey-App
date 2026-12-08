import { Route, Routes } from 'react-router'
import RootLayout from '@/app/RootLayout'
import AboutPage from '@/features/about/AboutPage'
import AdminPage from '@/features/admin/AdminPage'
import CvPage from '@/features/cv/CvPage'
import HomePage from '@/features/home/HomePage'
import NotFoundPage from '@/features/not-found/NotFoundPage'
import ProjectDetailPage from '@/features/projects/ProjectDetailPage'
import ProjectsPage from '@/features/projects/ProjectsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:slug" element={<ProjectDetailPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="cv" element={<CvPage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
