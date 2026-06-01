import { jsPDF } from 'jspdf'
import type { PdfTemplate, PortfolioProject } from '../types/portfolio'

type Profile = {
  name: string
  title: string
  email: string
  website: string
  linkedIn: string
  github: string
}

export const exportPortfolioPdf = (
  projects: PortfolioProject[],
  template: PdfTemplate,
  profile: Profile,
) => {
  const doc = new jsPDF({
    orientation: template.orientation,
    unit: 'mm',
    format: [
      Number.parseFloat(template.width.replace('mm', '')),
      Number.parseFloat(template.height.replace('mm', '')),
    ],
  })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(24)
  doc.text(profile.name, 20, 24)
  doc.setFontSize(14)
  doc.text(profile.title, 20, 33)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`Email: ${profile.email}`, 20, 44)
  doc.text(`Website: ${profile.website}`, 20, 50)
  doc.text(`LinkedIn: ${profile.linkedIn}`, 20, 56)
  doc.text(`GitHub: ${profile.github}`, 20, 62)

  let y = 78
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text('Project Catalog', 20, y)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)

  projects.forEach((project, index) => {
    y += 8

    if (y > 270) {
      doc.addPage()
      y = 24
    }

    doc.text(`${index + 1}. ${project.name} (${project.category})`, 20, y)
    y += 5

    const description = doc.splitTextToSize(project.shortDescription, 170)
    doc.text(description, 24, y)
    y += description.length * 5
  })

  doc.save(`portfolio-catalog-${template.id}.pdf`)
}
