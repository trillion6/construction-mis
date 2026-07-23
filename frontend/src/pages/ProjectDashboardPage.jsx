import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import api from '../api'
import AIChat from '../components/AIChat'
import AIDelayPredictor from '../components/AIDelayPredictor'
import DashboardCharts from '../components/DashboardCharts'
import ReportGenerator from '../components/ReportGenerator'

function ProjectDashboardPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [activityForm, setActivityForm] = useState({
    name: '',
    planned_start: '',
    planned_finish: '',
  })
  const [activitySubmitting, setActivitySubmitting] = useState(false)
  const [activityError, setActivityError] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function fetchProject() {
      try {
        setLoading(true)
        const [projectResponse, activitiesResponse] = await Promise.all([
          api.get(`/projects/${id}`),
          api.get(`/projects/${id}/activities/`),
        ])
        if (active) {
          setProject(projectResponse.data)
          setActivities(activitiesResponse.data)
        }
      } catch (fetchError) {
        if (active) {
          setError('Unable to load project details.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchProject()

    return () => {
      active = false
    }
  }, [id])

  const handleActivityChange = (event) => {
    const { name, value } = event.target
    setActivityForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const refreshActivities = async () => {
    const response = await api.get(`/projects/${id}/activities/`)
    setActivities(response.data)
  }

  const formatDateForApi = (value) => {
    if (!value) {
      return ''
    }

    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return value.toISOString().slice(0, 10)
    }

    return String(value).slice(0, 10)
  }

  const handleActivitySubmit = async (event) => {
    event.preventDefault()
    setActivitySubmitting(true)
    setActivityError('')

    try {
      await api.post(`/projects/${id}/activities/`, {
        name: activityForm.name.trim(),
        planned_start: formatDateForApi(activityForm.planned_start),
        planned_finish: formatDateForApi(activityForm.planned_finish),
      })
      setActivityForm({
        name: '',
        planned_start: '',
        planned_finish: '',
      })
      await refreshActivities()
    } catch (submitError) {
      setActivityError('Unable to create the activity. Please check the form and try again.')
    } finally {
      setActivitySubmitting(false)
    }
  }

  if (loading) {
    return <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">Loading project dashboard...</div>
  }

  if (error) {
    return <div className="rounded-3xl border border-red-400/20 bg-red-400/10 p-8 text-red-100">{error}</div>
  }

  if (!project) {
    return <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-slate-300">Project not found.</div>
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold text-white">Project Dashboard</h2>
          <p className="mt-2 text-sm text-slate-400">Overview of the selected project and its current plan.</p>
        </div>
        <div className="flex items-center gap-3">
          <ReportGenerator project={project} activities={activities} />
          <Link
            to="/projects"
            className="rounded-2xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
          >
            Back to Projects
          </Link>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm text-slate-400">Project Name</div>
          <div className="mt-2 text-xl font-semibold text-white">{project.name}</div>
        </article>
        <article className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm text-slate-400">Client</div>
          <div className="mt-2 text-xl font-semibold text-white">{project.client}</div>
        </article>
        <article className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm text-slate-400">Budget</div>
          <div className="mt-2 text-xl font-semibold text-white">{project.budget}</div>
        </article>
        <article className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm text-slate-400">Project Window</div>
          <div className="mt-2 text-xl font-semibold text-white">
            {project.start_date} - {project.end_date}
          </div>
        </article>
      </div>

      <section className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8">
        <h3 className="text-2xl font-semibold text-white">Project Activities</h3>
        <p className="mt-3 text-slate-400">Create activities and submit DPRs from here.</p>

        <form onSubmit={handleActivitySubmit} className="mt-6 grid gap-4 rounded-3xl border border-white/10 bg-slate-950/50 p-5 md:grid-cols-4">
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-slate-300">Name</span>
            <input
              type="text"
              name="name"
              value={activityForm.name}
              onChange={handleActivityChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
              placeholder="Flue Can Erection"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">Planned Start Date</span>
            <input
              type="date"
              name="planned_start"
              value={activityForm.planned_start}
              onChange={handleActivityChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">Planned Finish Date</span>
            <input
              type="date"
              name="planned_finish"
              value={activityForm.planned_finish}
              onChange={handleActivityChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            />
          </label>

          <div className="md:col-span-4 flex items-center justify-end gap-3">
            {activityError ? <span className="text-sm text-red-200">{activityError}</span> : null}
            <button
              type="submit"
              disabled={activitySubmitting}
              className="rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {activitySubmitting ? 'Saving...' : 'Add Activity'}
            </button>
          </div>
        </form>

        <div className="mt-8">
          <DashboardCharts activities={activities} />
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-white/5 text-slate-300">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Planned Start</th>
                <th className="px-4 py-3 font-medium">Planned Finish</th>
                <th className="px-4 py-3 font-medium">Actual Start</th>
                <th className="px-4 py-3 font-medium">Actual Finish</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-slate-200">
              {activities.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-6 text-slate-400">
                    No activities found.
                  </td>
                </tr>
              ) : (
                activities.map((activity) => (
                  <tr key={activity.id} className="bg-slate-950/30">
                    <td className="px-4 py-3 font-medium text-white">{activity.name}</td>
                    <td className="px-4 py-3">{activity.planned_start}</td>
                    <td className="px-4 py-3">{activity.planned_finish}</td>
                    <td className="px-4 py-3">{activity.actual_start ?? '-'}</td>
                    <td className="px-4 py-3">{activity.actual_finish ?? '-'}</td>
                    <td className="px-4 py-3">{activity.status}</td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/activities/${activity.id}/dpr/new`}
                        className="inline-flex rounded-2xl border border-amber-400/30 px-4 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/10"
                      >
                        Submit DPR
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <AIDelayPredictor />
        <AIChat projectId={project.id} />
      </div>
    </section>
  )
}

export default ProjectDashboardPage
