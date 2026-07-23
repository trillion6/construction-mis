import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import Layout from './components/Layout'
import CreateDprPage from './pages/CreateDprPage'
import CreateProjectPage from './pages/CreateProjectPage'
import ProjectsPage from './pages/ProjectsPage'
import ProjectDashboardPage from './pages/ProjectDashboardPage'
import ReportsPage from './pages/ReportsPage'

function DashboardHome() {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-8">
      <h2 className="text-3xl font-semibold text-white">Dashboard</h2>
      <p className="mt-3 max-w-2xl text-slate-400">
        Welcome to the construction planning dashboard. Use the sidebar to review projects and future MIS views.
      </p>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardHome />} />
          <Route path="projects/new" element={<CreateProjectPage />} />
          <Route path="projects/:id" element={<ProjectDashboardPage />} />
          <Route path="activities/:activityId/dpr/new" element={<CreateDprPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
