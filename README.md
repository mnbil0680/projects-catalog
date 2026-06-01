# Portfolio Operating System (Configuration-Driven)

A React 19 + TypeScript + Vite portfolio management platform built as a **configuration-driven architecture**.

## What is implemented

- Dynamic category registry (`src/configurations/categories.json`)
- Dynamic technology registry (`src/configurations/technologies.json`)
- Configurable portfolio templates (`src/configurations/portfolio-layouts.json`)
- Configurable themes (`src/configurations/themes.json`)
- Configurable PDF templates (`src/configurations/pdf-templates.json`)
- Full project schema with custom metadata (`src/types/portfolio.ts`, `src/data/projects.json`)
- Dashboard statistics + charts
- Search, fuzzy matching, autocomplete suggestions
- Multi-filter system (category, technology, year, featured, status)
- Project detail view with links, features, challenges, achievements
- Multilingual UI toggle (English/Arabic)
- Content source layer adapters (local JSON + placeholders for DB/CMS/GitHub/Notion/Sheets)
- Plugin registry scaffold
- PDF catalog export with template dimensions/orientation via `jsPDF`

## Run locally

```bash
npm install
npm run dev
```

## Validate

```bash
npm run lint
npm run build
```

## Configuration-first customization

Most business changes are done without code edits by updating JSON files in `src/configurations/` and project data in `src/data/projects.json`.

Examples:

- Add a new project category/subcategory
- Add or regroup technologies
- Add/modify portfolio templates
- Add/modify PDF layouts and page dimensions
- Add/modify themes

## Current architecture modules

- `src/services/contentSources.ts` – source adapters and source switching
- `src/services/pdfCatalog.ts` – template-based PDF export service
- `src/services/plugins.ts` – plugin registry
- `src/utils/portfolio.ts` – search, filtering, analytics metrics

This baseline is structured to scale into admin-managed dynamic configuration and plugin expansion.
