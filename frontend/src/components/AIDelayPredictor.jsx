import { useState } from 'react'

import api from '../api'

const initialFormState = {
  planned_progress: '',
  actual_progress: '',
  manpower_shortage: '',
  equipment_breakdown_hours: '',
  weather_condition: '',
  material_shortage: '',
}

function AIDelayPredictor() {
  const [formData, setFormData] = useState(initialFormState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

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
    setResult(null)

    try {
      const payload = {
        planned_progress: Number(formData.planned_progress),
        actual_progress: Number(formData.actual_progress),
        manpower_shortage: Number(formData.manpower_shortage),
        equipment_breakdown_hours: Number(formData.equipment_breakdown_hours),
        weather_condition: Number(formData.weather_condition),
        material_shortage: Number(formData.material_shortage),
      }

      const response = await api.post('/ai/predict-delay/', payload)
      setResult(response.data)
    } catch (submitError) {
      setError('Unable to run AI analysis right now. Please check the backend endpoint and try again.')
    } finally {
      setLoading(false)
    }
  }

  const rawDelayProbability = Number(result?.delay_probability ?? 0)
  const delayProbability = rawDelayProbability <= 1 ? rawDelayProbability * 100 : rawDelayProbability
  const isHighRisk = delayProbability > 50

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold text-white">AI Delay Predictor</h3>
          <p className="mt-2 text-sm text-slate-400">Assess likely schedule slippage using current site signals.</p>
        </div>
        <div className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">ML</div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Planned Progress (%)</span>
          <input
            type="number"
            name="planned_progress"
            step="0.01"
            value={formData.planned_progress}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            placeholder="60"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Actual Progress (%)</span>
          <input
            type="number"
            name="actual_progress"
            step="0.01"
            value={formData.actual_progress}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            placeholder="48"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Manpower Shortage</span>
          <input
            type="number"
            name="manpower_shortage"
            step="0.01"
            value={formData.manpower_shortage}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            placeholder="5"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Equipment Breakdown Hours</span>
          <input
            type="number"
            name="equipment_breakdown_hours"
            step="0.01"
            value={formData.equipment_breakdown_hours}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            placeholder="2"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Weather Condition</span>
          <input
            type="number"
            name="weather_condition"
            min="0"
            max="2"
            step="1"
            value={formData.weather_condition}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            placeholder="0"
          />
          <p className="text-xs text-slate-500">0 = Clear, 1 = Rain, 2 = Extreme</p>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Material Shortage</span>
          <input
            type="number"
            name="material_shortage"
            min="0"
            max="1"
            step="1"
            value={formData.material_shortage}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-amber-400/50"
            placeholder="0"
          />
          <p className="text-xs text-slate-500">0 = No, 1 = Yes</p>
        </label>

        <div className="md:col-span-2 flex items-center justify-end gap-3">
          {error ? <span className="text-sm text-red-200">{error}</span> : null}
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Analyzing...' : 'Run AI Analysis'}
          </button>
        </div>
      </form>

      {result ? (
        <div
          className={`mt-6 rounded-3xl border p-5 ${
            isHighRisk ? 'border-red-400/30 bg-red-400/10' : 'border-emerald-400/30 bg-emerald-400/10'
          }`}
        >
          <div className={`text-2xl font-semibold ${isHighRisk ? 'text-red-100' : 'text-emerald-100'}`}>
            Delay Probability: {Math.round(delayProbability)}%
          </div>
          <p className={`mt-2 text-sm ${isHighRisk ? 'text-red-100/90' : 'text-emerald-100/90'}`}>
            {result.prediction_message}
          </p>
        </div>
      ) : null}
    </section>
  )
}

export default AIDelayPredictor
