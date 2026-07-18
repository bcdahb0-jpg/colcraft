import { Badge } from './ui/Badge'
import { cn } from '../lib/cn'
import type { Run } from '../types'

interface PipelineProps {
  run: Run
}

type StepState = '' | 'done' | 'current'

interface Step {
  no: string
  name: string
  meta: string
  state: StepState
}

export function Pipeline({ run }: PipelineProps) {
  const tools = run.tool_runs
  const has = (n: string) => tools.some((t) => t.tool === n)
  const get = (n: string) => tools.find((t) => t.tool === n)
  const meta = (n: string) => {
    const t = get(n)
    return t ? `${t.summary} · ${t.duration_seconds}s` : '等待前置步骤'
  }

  const steps: Step[] = [
    {
      no: '01',
      name: '检索文献',
      meta: has('semantic_search') ? meta('semantic_search') : '等待前置步骤',
      state: has('semantic_search') ? 'done' : '',
    },
    {
      no: '02',
      name: '提取证据',
      meta: has('evidence_extract') ? meta('evidence_extract') : '等待前置步骤',
      state: has('evidence_extract') ? 'done' : '',
    },
    {
      no: '03',
      name: '标准化结构',
      meta: has('rdkit_standardize')
        ? meta('rdkit_standardize')
        : run.status === 'running'
          ? '运行中'
          : run.status === 'paused'
            ? '暂停'
            : '等待',
      state: has('rdkit_standardize')
        ? 'done'
        : run.status === 'running'
          ? 'current'
          : '',
    },
    {
      no: '04',
      name: '人工审核与导出',
      meta: run.status === 'succeeded' ? '导出完成' : '等待确认',
      state: run.status === 'succeeded' ? 'done' : '',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s) => {
        const tag = s.state === 'done' ? 'DONE' : s.state === 'current' ? 'RUNNING' : 'QUEUED'
        return (
          <div
            key={s.no}
            className={cn(
              'rounded-xl border p-3',
              s.state === 'done'
                ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-900/10'
                : s.state === 'current'
                  ? 'border-teal-400 bg-teal-50 dark:border-teal-700 dark:bg-teal-900/20'
                  : 'border-slate-200 dark:border-slate-800',
            )}
          >
            <div className="flex items-center justify-between">
              <span className="mono text-[11px] text-slate-400">{s.no}</span>
              <Badge tone={s.state === 'done' ? 'success' : s.state === 'current' ? 'info' : 'muted'}>
                {tag}
              </Badge>
            </div>
            <div className="mt-1 text-sm font-medium">{s.name}</div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{s.meta}</div>
          </div>
        )
      })}
    </div>
  )
}
