import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import api from '../api'

const initialFormState = {
  name: '',
  client: '',
  contractor: '',
  start_date: '',
  end_date: '',
  budget: '',
}

function CreateProjectPage() {
  const [formData, setFormData] = useState(initialFormState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      await api.post('/projects/', {
        ...formData,
        budget: Number(formData.budget),
      })
      navigate('/projects')
    } catch (submitError) {
      setError('Unable to create the project. Please check the form and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-3xl font-semibold text-white">Create Project</h2>
        <p className="mt-2 text-sm text-slate-400">Add a new construction project to the MIS platform.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 md:p-8"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">Project Name</span>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20"
              placeholder="Project name"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">Client</span>
            <input
              name="client"
              value={formData.client}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20"
              placeholder="Client name"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">Contractor</span>
            <input
              name="contractor"
              value={formData.contractor}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20"
              placeholder="Contractor name"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">Budget</span>
            <input
              name="budget"
              type="number"
              min="0"
              step="0.01"
              value={formData.budget}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20"
              placeholder="0.00"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">Start Date</span>
            <input
              name="start_date"
              type="date"
              value={formData.start_date}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-300">End Date</span>
            <input
              name="end_date"
              type="date"
              value={formData.end_date}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20"
            />
          </label>
        </div>

        {error ? <p className="mt-5 rounded-2xl bg-red-400/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Saving...' : 'Create Project'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center justify-center rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreateProjectPage
