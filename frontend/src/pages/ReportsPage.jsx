import { useEffect, useState } from 'react'

import api from '../api'

function ReportsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadingId, setDownloadingId] = useState(null)

  useEffect(() => {
    let active = true

    async function fetchProjects() {
      try {
        setLoading(true)
        const response = await api.get('/projects/')
        if (active) {
          setProjects(response.data)
        }
      } catch (fetchError) {
        if (active) {
          setError('Unable to load reports right now.')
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

  const handleDownload = (project) => {
    setError('')
    setDownloadingId(project.id)
    window.open(`http://localhost:8000/api/projects/${project.id}/report`, '_blank')
    setDownloadingId(null)
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 className="text-3xl font-semibold text-white">Global Reports Hub</h2>
        <p className="mt-2 text-sm text-slate-400">Download project-level PDF reports for presentation and review.</p>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">Loading projects...</div>
      ) : error ? (
        <div className="rounded-3xl border border-red-400/20 bg-red-400/10 p-8 text-red-100">{error}</div>
      ) : projects.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">
          No projects found. Please create one first.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="group rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 transition hover:-translate-y-1 hover:border-amber-400/30 hover:bg-white/8"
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

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleDownload(project)}
                  disabled={downloadingId === project.id}
                  className="inline-flex rounded-2xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {downloadingId === project.id ? 'Downloading...' : 'Download PDF'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default ReportsPage
