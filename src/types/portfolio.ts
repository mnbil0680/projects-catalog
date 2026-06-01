export type Category = {
  id: string
  name: string
  icon?: string
  color?: string
  hidden?: boolean
  children?: Category[]
}

export type Technology = {
  name: string
  type: string
  icon?: string
}

export type TemplateSection = {
  enabled: boolean
  layout: string
}

export type PortfolioTemplate = {
  id: string
  name: string
  header: TemplateSection
  hero: TemplateSection
  cards: TemplateSection
  projectDetails: TemplateSection
  footer: TemplateSection
}

export type Theme = {
  id: string
  name: string
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
    cards: string
    text: string
  }
  borderRadius: string
  shadow: string
  fontFamily: string
}

export type PdfTemplate = {
  id: string
  name: string
  width: string
  height: string
  orientation: 'portrait' | 'landscape'
  sections: string[]
}

export type PortfolioProject = {
  id: string
  name: string
  slug: string
  category: string
  subCategory?: string
  featured: boolean
  status: string
  completionDate: string
  client: string
  industry: string
  description: string
  shortDescription: string
  problemSolved: string
  solutionProvided: string
  businessImpact: string
  technologies: string[]
  skills: string[]
  githubRepo: string
  liveDemo: string
  caseStudy: string
  screenshots: string[]
  videoDemo: string
  thumbnail: string
  architectureDiagram: string
  databaseDesign: string
  deploymentUrl: string
  documentation: string
  teamSize: string
  role: string
  duration: string
  challenges: string[]
  achievements: string[]
  features: string[]
  tags: string[]
  customMetadata?: Record<string, string>
  createdAt: string
  updatedAt: string
}

export type PortfolioFilters = {
  category: string
  technology: string
  year: string
  featured: 'all' | 'featured'
  status: string
  query: string
}
