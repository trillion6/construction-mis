import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import api from '../api'

const initialFormState = {
  date: '',
  planned_qty: '',
  actual_qty: '',
  manpower_count: '',
  remarks: '',
}

function CreateDprPage() {
  const { activityId } = useParams()
  const navigate = useNavigate()
  const [formData, setFormData] = useState(initialFormState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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
    setSuccess('')

    try {
      await api.post(`/activities/${activityId}/dpr/`, {
        ...formData,
        planned_qty: Number(formData.planned_qty),
        actual_qty: Number(formData.actual_qty),
        manpower_count: Number(formData.manpower_count),
      })
      setSuccess('DPR submitted successfully.')
      navigate('/projects')
    } catch (submitError) {
      setError('Unable to submit the DPR. Please check the form and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-3xl font-semibold text-white">Submit DPR</h2>
        <p className="mt-2 text-sm text-slate-400">Record the daily progress for activity #{activityId}.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Date</span>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-amber-400"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Planned Quantity</span>
            <input
              type="number"
              name="planned_qty"
              step="0.01"
              value={formData.planned_qty}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-amber-400"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Actual Quantity</span>
            <input
              type="number"
              name="actual_qty"
              step="0.01"
              value={formData.actual_qty}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-amber-400"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Manpower Count</span>
            <input
              type="number"
              name="manpower_count"
              value={formData.manpower_count}
              onChange={handleChange}
              required
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-amber-400"
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-slate-200">Remarks</span>
            <textarea
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              rows="4"
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-amber-400"
              placeholder="Add any notes about the day's work"
            />
          </label>
        </div>

        {error ? <p className="rounded-2xl bg-red-400/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}
        {success ? <p className="rounded-2xl bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{success}</p> : null}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Submitting...' : 'Submit DPR'}
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
          >
            Go Back
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreateDprPage