import type { Category, PortfolioFilters, PortfolioProject, Technology } from '../types/portfolio'

const normalize = (value: string) => value.trim().toLowerCase()

const isFuzzyMatch = (query: string, value: string) => {
  const q = normalize(query)
  const target = normalize(value)

  if (!q) {
    return true
  }

  if (target.includes(q)) {
    return true
  }

  let qIndex = 0

  for (const char of target) {
    if (char === q[qIndex]) {
      qIndex += 1
      if (qIndex === q.length) {
        return true
      }
    }
  }

  return false
}

export const getSearchSuggestions = (projects: PortfolioProject[], query: string) => {
  const q = normalize(query)

  if (!q) {
    return []
  }

  const values = new Set<string>()

  projects.forEach((project) => {
    values.add(project.name)
    project.technologies.forEach((technology) => values.add(technology))
    project.tags.forEach((tag) => values.add(tag))
  })

  return [...values].filter((item) => isFuzzyMatch(q, item)).slice(0, 8)
}

export const filterProjects = (
  projects: PortfolioProject[],
  filters: PortfolioFilters,
) => {
  return projects.filter((project) => {
    const projectYear = new Date(project.completionDate).getFullYear().toString()

    const matchesCategory =
      filters.category === 'all' ||
      project.category === filters.category ||
      project.subCategory === filters.category
    const matchesTechnology =
      filters.technology === 'all' ||
      project.technologies.some(
        (technology) => normalize(technology) === normalize(filters.technology),
      )
    const matchesYear = filters.year === 'all' || projectYear === filters.year
    const matchesFeatured =
      filters.featured === 'all' || (filters.featured === 'featured' && project.featured)
    const matchesStatus =
      filters.status === 'all' || normalize(project.status) === normalize(filters.status)
    const matchesQuery =
      !filters.query ||
      [
        project.name,
        project.description,
        project.shortDescription,
        ...project.technologies,
        ...project.tags,
        project.industry,
      ].some((value) => isFuzzyMatch(filters.query, value))

    return (
      matchesCategory &&
      matchesTechnology &&
      matchesYear &&
      matchesFeatured &&
      matchesStatus &&
      matchesQuery
    )
  })
}

export const getDashboardMetrics = (
  projects: PortfolioProject[],
  categories: Category[],
  technologies: Technology[],
) => {
  const categoryCounts = new Map<string, number>()
  const technologyCounts = new Map<string, number>()

  const registerCategory = (category: Category) => {
    categoryCounts.set(category.id, 0)
    category.children?.forEach(registerCategory)
  }

  categories.forEach(registerCategory)
  technologies.forEach((technology) => technologyCounts.set(technology.name, 0))

  projects.forEach((project) => {
    categoryCounts.set(project.category, (categoryCounts.get(project.category) ?? 0) + 1)
    if (project.subCategory) {
      categoryCounts.set(
        project.subCategory,
        (categoryCounts.get(project.subCategory) ?? 0) + 1,
      )
    }

    project.technologies.forEach((technology) => {
      technologyCounts.set(technology, (technologyCounts.get(technology) ?? 0) + 1)
    })
  })

  return {
    totalProjects: projects.length,
    featuredProjects: projects.filter((project) => project.featured).length,
    totalGithubRepositories: projects.filter((project) => project.githubRepo).length,
    totalLiveProjects: projects.filter((project) => project.liveDemo || project.deploymentUrl)
      .length,
    projectsPerCategory: [...categoryCounts.entries()]
      .filter(([, count]) => count > 0)
      .map(([category, count]) => ({ category, count })),
    technologiesUsage: [...technologyCounts.entries()]
      .filter(([, count]) => count > 0)
      .map(([technology, count]) => ({ technology, count }))
      .sort((a, b) => b.count - a.count),
  }
}
