export type PortfolioPlugin = {
  id: string
  name: string
  enabled: boolean
  description: string
}

export const plugins: PortfolioPlugin[] = [
  {
    id: 'analytics-plugin',
    name: 'Analytics Plugin',
    enabled: true,
    description: 'Adds portfolio traffic and engagement analytics widgets.',
  },
  {
    id: 'testimonials-plugin',
    name: 'Testimonials Plugin',
    enabled: false,
    description: 'Adds client testimonials and social proof sections.',
  },
  {
    id: 'certifications-plugin',
    name: 'Certifications Plugin',
    enabled: false,
    description: 'Adds certification records to portfolio details and PDF export.',
  },
]
