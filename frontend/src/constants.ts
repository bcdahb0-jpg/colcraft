import type { EvidenceType, RunStatus } from './types'

export const EVIDENCE_LABEL: Record<EvidenceType, string> = {
  literature_fact: '文献事实',
  tool_calculation: '工具计算',
  model_prediction: '模型预测',
  human_review: '人工确认',
}

export const STATUS_LABEL: Record<RunStatus, string> = {
  queued: '排队中',
  running: '运行中',
  succeeded: '已完成',
  failed: '失败',
  paused: '待审核',
}

// 运行 ID 转简洁标签：run-2026-0715-04 → RUN-0715-04
export function runTag(id: string): string {
  return id.toUpperCase().replace('2026-', '')
}

// 工具连接状态（前端展示用，依据 run.tool_runs 判断在线）
export interface Connector {
  name: string
  tool: string
  setup?: boolean
}

export const CONNECTORS: Connector[] = [
  { name: 'Semantic Scholar', tool: 'semantic_search' },
  { name: 'RDKit', tool: 'rdkit_standardize' },
  { name: 'ADMET', tool: 'admet_predict' },
  { name: 'ChemMCP', tool: 'chemmcp', setup: true },
]
