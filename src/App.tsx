import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import categoriesConfig from './configurations/categories.json'
import pdfTemplatesConfig from './configurations/pdf-templates.json'
import portfolioLayoutsConfig from './configurations/portfolio-layouts.json'
import technologiesConfig from './configurations/technologies.json'
import themesConfig from './configurations/themes.json'
import { getProjectsFromContentSource, listContentSources } from './services/contentSources'
import { exportPortfolioPdf } from './services/pdfCatalog'
import { plugins } from './services/plugins'
import type { Category, PdfTemplate, PortfolioFilters, PortfolioProject, Theme } from './types/portfolio'
import { filterProjects, getDashboardMetrics, getSearchSuggestions } from './utils/portfolio'
import './App.css'

const translations = {
  en: {
    title: 'Portfolio Operating System',
    subtitle:
      'Configuration-driven project management, showcase, analytics, and professional PDF catalog export.',
    searchPlaceholder: 'Search projects, technologies, tags...',
    exportCatalog: 'Export PDF Catalog',
    selectTheme: 'Theme',
    selectTemplate: 'Portfolio Template',
    selectPdfTemplate: 'PDF Template',
  },
  ar: {
    title: 'نظام إدارة معرض المشاريع',
    subtitle:
      'منصة مبنية على الإعدادات لإدارة المشاريع وعرضها وتحليلها وتصدير كتالوج PDF احترافي.',
    searchPlaceholder: 'ابحث عن المشاريع أو التقنيات أو الوسوم...',
    exportCatalog: 'تصدير كتالوج PDF',
    selectTheme: 'الثيم',
    selectTemplate: 'قالب الواجهة',
    selectPdfTemplate: 'قالب PDF',
  },
} as const

const profile = {
  name: 'Your Name',
  title: 'Senior Software Engineer & Architect',
  email: 'you@example.com',
  website: 'https://your-portfolio.dev',
  linkedIn: 'https://linkedin.com/in/your-profile',
  github: 'https://github.com/your-profile',
}

const flattenCategories = (categories: Category[]): Category[] =>
  categories.flatMap((category) => [category, ...(category.children ? flattenCategories(category.children) : [])])

function App() {
  const [projects, setProjects] = useState<PortfolioProject[]>([])
  const [language, setLanguage] = useState<'en' | 'ar'>('en')
  const [selectedThemeId, setSelectedThemeId] = useState(themesConfig.themes[0]?.id ?? '')
  const [selectedTemplateId, setSelectedTemplateId] = useState(portfolioLayoutsConfig.templates[0]?.id ?? '')
  const [selectedPdfTemplateId, setSelectedPdfTemplateId] = useState(pdfTemplatesConfig.pdfTemplates[0]?.id ?? '')
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [filters, setFilters] = useState<PortfolioFilters>({
    category: 'all',
    technology: 'all',
    year: 'all',
    featured: 'all',
    status: 'all',
    query: '',
  })

  useEffect(() => {
    const loadProjects = async () => {
      const data = await getProjectsFromContentSource('local-json')
      setProjects(data)
      setSelectedProjectId(data[0]?.id ?? '')
    }

    void loadProjects()
  }, [])

  const selectedTheme = useMemo<Theme | undefined>(
    () => themesConfig.themes.find((theme) => theme.id === selectedThemeId),
    [selectedThemeId],
  )

  const selectedPdfTemplate = useMemo<PdfTemplate | undefined>(
    () =>
      (pdfTemplatesConfig.pdfTemplates as PdfTemplate[]).find(
        (template) => template.id === selectedPdfTemplateId,
      ),
    [selectedPdfTemplateId],
  )

  const projectCategories = useMemo(
    () => flattenCategories(categoriesConfig.categories).filter((category) => !category.hidden),
    [],
  )

  const filteredProjects = useMemo(() => filterProjects(projects, filters), [projects, filters])

  const metrics = useMemo(
    () => getDashboardMetrics(projects, categoriesConfig.categories, technologiesConfig.technologies),
    [projects],
  )

  const selectedProject = useMemo(
    () => filteredProjects.find((project) => project.id === selectedProjectId) ?? filteredProjects[0],
    [filteredProjects, selectedProjectId],
  )

  const suggestions = useMemo(() => getSearchSuggestions(projects, filters.query), [projects, filters.query])

  const years = useMemo(
    () => [...new Set(projects.map((project) => new Date(project.completionDate).getFullYear().toString()))],
    [projects],
  )

  const statuses = useMemo(() => [...new Set(projects.map((project) => project.status))], [projects])

  const dictionary = translations[language]

  return (
    <main
      className="app"
      style={{
        '--primary': selectedTheme?.colors.primary,
        '--secondary': selectedTheme?.colors.secondary,
        '--accent': selectedTheme?.colors.accent,
        '--background': selectedTheme?.colors.background,
        '--cards': selectedTheme?.colors.cards,
        '--text': selectedTheme?.colors.text,
        '--radius': selectedTheme?.borderRadius,
        '--shadow': selectedTheme?.shadow,
        '--font': selectedTheme?.fontFamily,
      } as CSSProperties}
    >
      <header className="hero-card">
        <div>
          <p className="badge">Portfolio OS</p>
          <h1>{dictionary.title}</h1>
          <p>{dictionary.subtitle}</p>
        </div>
        <div className="controls-grid">
          <label>
            Language
            <select value={language} onChange={(event) => setLanguage(event.target.value as 'en' | 'ar')}>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </label>
          <label>
            {dictionary.selectTheme}
            <select value={selectedThemeId} onChange={(event) => setSelectedThemeId(event.target.value)}>
              {themesConfig.themes.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {dictionary.selectTemplate}
            <select value={selectedTemplateId} onChange={(event) => setSelectedTemplateId(event.target.value)}>
              {portfolioLayoutsConfig.templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {dictionary.selectPdfTemplate}
            <select
              value={selectedPdfTemplateId}
              onChange={(event) => setSelectedPdfTemplateId(event.target.value)}
            >
              {pdfTemplatesConfig.pdfTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              if (!selectedPdfTemplate) {
                return
              }

              exportPortfolioPdf(filteredProjects, selectedPdfTemplate, profile)
            }}
          >
            {dictionary.exportCatalog}
          </button>
        </div>
      </header>

      <section className="card-grid stats-grid">
        <article className="stat-card">
          <h3>Total Projects</h3>
          <strong>{metrics.totalProjects}</strong>
        </article>
        <article className="stat-card">
          <h3>Featured Projects</h3>
          <strong>{metrics.featuredProjects}</strong>
        </article>
        <article className="stat-card">
          <h3>GitHub Repositories</h3>
          <strong>{metrics.totalGithubRepositories}</strong>
        </article>
        <article className="stat-card">
          <h3>Live Projects</h3>
          <strong>{metrics.totalLiveProjects}</strong>
        </article>
      </section>

      <section className="card-grid charts-grid">
        <article className="chart-card">
          <h2>Projects Per Category</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={metrics.projectsPerCategory}>
              <XAxis dataKey="category" hide />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="var(--secondary)" radius={8} />
            </BarChart>
          </ResponsiveContainer>
        </article>
        <article className="chart-card">
          <h2>Most Used Technologies</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={metrics.technologiesUsage.slice(0, 6)}
                dataKey="count"
                nameKey="technology"
                outerRadius={90}
                label
              >
                {metrics.technologiesUsage.slice(0, 6).map((entry, index) => (
                  <Cell key={entry.technology} fill={index % 2 === 0 ? 'var(--primary)' : 'var(--accent)'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </article>
      </section>

      <section className="card-grid filters-grid">
        <input
          value={filters.query}
          placeholder={dictionary.searchPlaceholder}
          onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
          list="project-suggestions"
        />
        <datalist id="project-suggestions">
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
        <select
          value={filters.category}
          onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}
        >
          <option value="all">All Categories</option>
          {projectCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          value={filters.technology}
          onChange={(event) => setFilters((current) => ({ ...current, technology: event.target.value }))}
        >
          <option value="all">All Technologies</option>
          {technologiesConfig.technologies.map((technology) => (
            <option key={technology.name} value={technology.name}>
              {technology.name}
            </option>
          ))}
        </select>
        <select value={filters.year} onChange={(event) => setFilters((current) => ({ ...current, year: event.target.value }))}>
          <option value="all">All Years</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        <select
          value={filters.featured}
          onChange={(event) =>
            setFilters((current) => ({ ...current, featured: event.target.value as PortfolioFilters['featured'] }))
          }
        >
          <option value="all">All Projects</option>
          <option value="featured">Featured Only</option>
        </select>
        <select
          value={filters.status}
          onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
        >
          <option value="all">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </section>

      <section className="content-grid">
        <aside className="card project-list">
          <h2>Projects ({filteredProjects.length})</h2>
          <ul>
            {filteredProjects.map((project) => (
              <li key={project.id}>
                <button type="button" onClick={() => setSelectedProjectId(project.id)}>
                  <strong>{project.name}</strong>
                  <span>{project.shortDescription}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <article className="card project-details">
          {selectedProject ? (
            <>
              <img src={selectedProject.thumbnail} alt={`${selectedProject.name} thumbnail`} />
              <h2>{selectedProject.name}</h2>
              <p>{selectedProject.description}</p>
              <div className="pill-row">
                <span>{selectedProject.category}</span>
                <span>{selectedProject.subCategory}</span>
                <span>{selectedProject.status}</span>
                <span>{selectedProject.completionDate}</span>
              </div>
              <h3>Problem & Solution</h3>
              <p>{selectedProject.problemSolved}</p>
              <p>{selectedProject.solutionProvided}</p>
              <h3>Key Features</h3>
              <ul>
                {selectedProject.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <h3>Challenges</h3>
              <ul>
                {selectedProject.challenges.map((challenge) => (
                  <li key={challenge}>{challenge}</li>
                ))}
              </ul>
              <h3>Achievements</h3>
              <ul>
                {selectedProject.achievements.map((achievement) => (
                  <li key={achievement}>{achievement}</li>
                ))}
              </ul>
              <h3>Technologies</h3>
              <div className="pill-row">
                {selectedProject.technologies.map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>
              <div className="links-row">
                <a href={selectedProject.githubRepo} target="_blank" rel="noreferrer">
                  GitHub Repository
                </a>
                {selectedProject.liveDemo && (
                  <a href={selectedProject.liveDemo} target="_blank" rel="noreferrer">
                    Live Demo
                  </a>
                )}
                {selectedProject.deploymentUrl && (
                  <a href={selectedProject.deploymentUrl} target="_blank" rel="noreferrer">
                    Deployment
                  </a>
                )}
              </div>
            </>
          ) : (
            <p>No project found for current filters.</p>
          )}
        </article>
      </section>

      <section className="card-grid bottom-grid">
        <article className="card">
          <h2>Technology Registry</h2>
          <ul className="stacked-list">
            {metrics.technologiesUsage.map((technology) => (
              <li key={technology.technology}>
                <span>{technology.technology}</span>
                <strong>{technology.count}</strong>
              </li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2>Configuration Snapshot</h2>
          <ul className="stacked-list">
            <li>
              <span>Categories</span>
              <strong>{projectCategories.length}</strong>
            </li>
            <li>
              <span>Technologies</span>
              <strong>{technologiesConfig.technologies.length}</strong>
            </li>
            <li>
              <span>Portfolio Templates</span>
              <strong>{portfolioLayoutsConfig.templates.length}</strong>
            </li>
            <li>
              <span>PDF Templates</span>
              <strong>{pdfTemplatesConfig.pdfTemplates.length}</strong>
            </li>
            <li>
              <span>Content Sources</span>
              <strong>{listContentSources().length}</strong>
            </li>
            <li>
              <span>Plugins</span>
              <strong>{plugins.length}</strong>
            </li>
            <li>
              <span>Selected Template</span>
              <strong>{selectedTemplateId}</strong>
            </li>
          </ul>
        </article>
      </section>
    </main>
  )
}

export default App
