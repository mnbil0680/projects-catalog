import projectsData from '../data/projects.json'
import type { PortfolioProject } from '../types/portfolio'

export type ContentSourceType =
  | 'local-json'
  | 'database'
  | 'cms'
  | 'github'
  | 'markdown'
  | 'notion'
  | 'google-sheets'

export type ContentSourceAdapter = {
  id: ContentSourceType
  name: string
  enabled: boolean
  fetchProjects: () => Promise<PortfolioProject[]>
}

const localJsonAdapter: ContentSourceAdapter = {
  id: 'local-json',
  name: 'Local JSON',
  enabled: true,
  fetchProjects: async () => projectsData.projects as unknown as PortfolioProject[],
}

const placeholderAdapter = (
  id: Exclude<ContentSourceType, 'local-json'>,
  name: string,
): ContentSourceAdapter => ({
  id,
  name,
  enabled: false,
  fetchProjects: async () => [],
})

const adapters: ContentSourceAdapter[] = [
  localJsonAdapter,
  placeholderAdapter('database', 'Database'),
  placeholderAdapter('cms', 'CMS'),
  placeholderAdapter('github', 'GitHub Repositories'),
  placeholderAdapter('markdown', 'Markdown Files'),
  placeholderAdapter('notion', 'Notion'),
  placeholderAdapter('google-sheets', 'Google Sheets'),
]

export const listContentSources = () => adapters

export const getProjectsFromContentSource = async (
  sourceId: ContentSourceType = 'local-json',
) => {
  const source = adapters.find((adapter) => adapter.id === sourceId)

  if (!source) {
    return []
  }

  return source.fetchProjects()
}
