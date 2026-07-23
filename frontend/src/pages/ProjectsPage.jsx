import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import api from '../api'

function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    async function fetchProjects() {
      try {
        setLoading(true)
        const response = await api.get('/projects/')
        if (active) {
          setProjects(response.data)
        }
      } catch (err) {
        if (active) {
          setError('Unable to load projects right now.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchProjects()

    return () => {
      active = false
    }
  }, [])

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-white">Projects</h2>
          <p className="mt-2 text-sm text-slate-400">Live project list from the FastAPI backend.</p>
        </div>

        <Link
          to="/projects/new"
          className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
        >
          Create New Project
        </Link>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">Loading projects...</div>
      ) : error ? (
        <div className="rounded-3xl border border-red-400/20 bg-red-400/10 p-8 text-red-100">{error}</div>
      ) : projects.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">
          No projects found. Please create one.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/projects/${project.id}`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  navigate(`/projects/${project.id}`)
                }
              }}
              className="group cursor-pointer rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 transition hover:-translate-y-1 hover:border-amber-400/30 hover:bg-white/8 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-white">{project.name}</h3>
                  <p className="mt-1 text-sm text-slate-400">Client: {project.client}</p>
                </div>
                <div className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
                  #{project.id}
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm text-slate-300">
                <div>
                  <dt className="text-slate-500">Contractor</dt>
                  <dd className="mt-1 font-medium text-slate-100">{project.contractor}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Budget</dt>
                  <dd className="mt-1 font-medium text-slate-100">{project.budget}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Start Date</dt>
                  <dd className="mt-1 font-medium text-slate-100">{project.start_date}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">End Date</dt>
                  <dd className="mt-1 font-medium text-slate-100">{project.end_date}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default ProjectsPage
