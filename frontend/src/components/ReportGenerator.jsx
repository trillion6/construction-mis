import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

function ReportGenerator({ project, activities = [] }) {
  const handleDownload = () => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.text(`Monthly Progress Report - ${project.name}`, 14, 18)

    doc.setFontSize(11)
    doc.text(`Client: ${project.client}`, 14, 30)
    doc.text(`Contractor: ${project.contractor}`, 14, 37)
    doc.text(`Dates: ${project.start_date} - ${project.end_date}`, 14, 44)
    doc.text(`Budget: ${project.budget}`, 14, 51)

    autoTable(doc, {
      startY: 60,
      head: [["Activity", "Status", "Planned Start", "Planned Finish", "Actual Start", "Actual Finish"]],
      body: activities.map((activity) => [
        activity.name,
        activity.status || 'Pending',
        activity.planned_start || '-',
        activity.planned_finish || '-',
        activity.actual_start || '-',
        activity.actual_finish || '-',
      ]),
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [17, 24, 39],
        textColor: [255, 255, 255],
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250],
      },
    })

    doc.save('Project_Report.pdf')
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="inline-flex items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-3 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20"
    >
      Download Project Report (PDF)
    </button>
  )
}

export default ReportGenerator