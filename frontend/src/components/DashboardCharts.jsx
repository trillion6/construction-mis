import Plot from 'react-plotly.js'

function DashboardCharts({ activities = [] }) {
  const statusCounts = activities.reduce(
    (counts, activity) => {
      const status = activity.status || 'Pending'
      counts[status] = (counts[status] || 0) + 1
      return counts
    },
    { Pending: 0, 'In Progress': 0, Completed: 0, Delayed: 0 },
  )

  const plannedValues = activities.map((activity, index) => 10 + index * 6)
  const actualValues = activities.map((activity, index) => Math.max(0, 8 + index * 5 - (index % 2 === 0 ? 1 : 3)))
  const labels = activities.map((activity, index) => activity.name || `Activity ${index + 1}`)

  return (
    <section className="mb-8 grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/20 md:p-6">
        <h3 className="text-xl font-semibold text-white">Planned vs Actual Quantity</h3>
        <p className="mt-2 text-sm text-slate-400">Mocked from the current activity list.</p>
        <Plot
          data={[
            {
              x: labels,
              y: plannedValues,
              type: 'bar',
              name: 'Planned Quantity',
              marker: { color: '#f59e0b' },
            },
            {
              x: labels,
              y: actualValues,
              type: 'bar',
              name: 'Actual Quantity',
              marker: { color: '#38bdf8' },
            },
          ]}
          layout={{
            autosize: true,
            height: 250,
            barmode: 'group',
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'transparent',
            font: { color: '#e5e7eb' },
            margin: { t: 20, b: 60, l: 40, r: 20 },
            legend: { orientation: 'h', y: 1.1 },
            xaxis: { tickangle: -30, gridcolor: 'rgba(255,255,255,0.08)' },
            yaxis: { gridcolor: 'rgba(255,255,255,0.08)' },
          }}
          config={{ displayModeBar: false, responsive: true }}
          style={{ width: '100%', minHeight: '250px' }}
          useResizeHandler={true}
        />
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/20 md:p-6">
        <h3 className="text-xl font-semibold text-white">Activity Status Breakdown</h3>
        <p className="mt-2 text-sm text-slate-400">Current state of the project activities.</p>
        <Plot
          data={[
            {
              labels: ['Pending', 'In Progress', 'Completed', 'Delayed'],
              values: [statusCounts.Pending, statusCounts['In Progress'], statusCounts.Completed, statusCounts.Delayed],
              type: 'pie',
              hole: 0.42,
              marker: {
                colors: ['#94a3b8', '#38bdf8', '#22c55e', '#ef4444'],
              },
              textinfo: 'label+percent',
              textposition: 'inside',
            },
          ]}
          layout={{
            autosize: true,
            height: 250,
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'transparent',
            font: { color: '#e5e7eb' },
            margin: { t: 20, b: 60, l: 40, r: 20 },
            showlegend: false,
          }}
          config={{ displayModeBar: false, responsive: true }}
          style={{ width: '100%', minHeight: '250px' }}
          useResizeHandler={true}
        />
      </div>
    </section>
  )
}

export default DashboardCharts