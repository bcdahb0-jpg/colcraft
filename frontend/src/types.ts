// ColCraft 前端类型定义
// 与后端 app/models.py 保持字段对齐。

export type RunStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'paused'

export type EvidenceType =
  | 'literature_fact'
  | 'tool_calculation'
  | 'model_prediction'
  | 'human_review'

export type ReviewStatus = 'confirmed' | 'needs_review'

export type ToolRunStatus = 'succeeded' | 'warning' | 'failed'

export interface Source {
  title: string
  venue: string
  year: number | string
  doi?: string | null
  locator: string
}

export interface Evidence {
  id: string
  claim: string
  evidence_type: EvidenceType
  source?: Source | null
  confidence?: number | null
  detail?: string | null
  review_status: ReviewStatus
}

export interface Molecule {
  name: string
  smiles: string
  properties: Record<string, string>
  review_status: ReviewStatus
}

export interface ToolRun {
  tool: string
  summary: string
  version: string
  duration_seconds: number
  status: ToolRunStatus
}

export interface Run {
  id: string
  project_id: string
  title: string
  question: string
  status: RunStatus
  progress: number
  evidence: Evidence[]
  molecules: Molecule[]
  tool_runs: ToolRun[]
  created_at?: string
}

export interface Project {
  id: string
  name: string
  description?: string
}

export interface Health {
  status: string
}

export interface ExportResponse {
  artifact_name: string
  formats: string[]
}
