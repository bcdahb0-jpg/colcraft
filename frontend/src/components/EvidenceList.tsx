import { Badge } from './ui/Badge'
import { EVIDENCE_LABEL } from '../constants'
import { cn } from '../lib/cn'
import type { Evidence, EvidenceType } from '../types'

interface EvidenceListProps {
  evidence: Evidence[]
  selectedId: string | null
  onSelect: (id: string) => void
}

const toneOf: Record<EvidenceType, 'info' | 'default' | 'warning' | 'success'> = {
  literature_fact: 'info',
  tool_calculation: 'default',
  model_prediction: 'warning',
  human_review: 'success',
}

function ConfidenceBar({ evidence }: { evidence: Evidence }) {
  let label: string
  let value: string
  let width: number
  let amber = false

  if (evidence.evidence_type === 'tool_calculation') {
    label = '验证状态'
    value = 'PASSED'
    width = 100
  } else if (evidence.evidence_type === 'human_review') {
    label = '人工确认'
    value = '已确认'
    width = 100
  } else {
    const c = evidence.confidence ?? 0
    label = evidence.evidence_type === 'model_prediction' ? '模型置信度' : '证据强度'
    value = c.toFixed(2)
    width = Math.round(c * 100)
    if (evidence.evidence_type === 'model_prediction' && c < 0.7) amber = true
  }

  return (
    <div>
      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        <span className="mono">{value}</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={cn('h-full rounded-full', amber ? 'bg-amber-500' : 'bg-teal-500')}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  )
}

export function EvidenceList({ evidence, selectedId, onSelect }: EvidenceListProps) {
  if (!evidence || evidence.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
        暂无证据记录。
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {evidence.map((item) => {
        const sourceText = item.source
          ? `${item.source.venue} ${item.source.year} · ${item.source.locator}`
          : item.detail || '工具运行记录'
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={cn(
              'rounded-xl border p-3 text-left transition-colors',
              item.id === selectedId
                ? 'border-teal-500 bg-teal-50 dark:border-teal-500 dark:bg-teal-900/20'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50',
            )}
          >
            <div className="mb-1.5">
              <Badge tone={toneOf[item.evidence_type]}>
                {EVIDENCE_LABEL[item.evidence_type]}
              </Badge>
            </div>
            <p className="text-sm">{item.claim}</p>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {sourceText}
            </div>
            <div className="mt-2">
              <ConfidenceBar evidence={item} />
            </div>
          </button>
        )
      })}
    </div>
  )
}
