import type {
  ExportResponse,
  Health,
  Project,
  Run,
} from './types'

// 同源调用后端 /api/*（FastAPI 托管在 8000，或 Vite dev proxy）。
const BASE = ''

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`请求失败 ${res.status} ${path}`)
  }
  return (await res.json()) as T
}

export function fetchHealth(): Promise<Health> {
  return getJSON<Health>('/api/health')
}

export function fetchProjects(): Promise<Project[]> {
  return getJSON<Project[]>('/api/projects')
}

export function fetchRuns(): Promise<Run[]> {
  return getJSON<Run[]>('/api/runs')
}

export function fetchRun(id: string): Promise<Run> {
  return getJSON<Run>(`/api/runs/${encodeURIComponent(id)}`)
}

export async function exportRun(id: string): Promise<ExportResponse> {
  const res = await fetch(`${BASE}/api/runs/${encodeURIComponent(id)}/export`, {
    method: 'POST',
  })
  if (!res.ok) {
    throw new Error(`导出失败 ${res.status}`)
  }
  return (await res.json()) as ExportResponse
}
