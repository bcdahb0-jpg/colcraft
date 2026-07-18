import { Badge } from './ui/Badge'
import { CONNECTORS, runTag, STATUS_LABEL } from '../constants'
import { cn } from '../lib/cn'
import type { Run } from '../types'

interface SidebarProps {
  runs: Run[]
  selectedRunId: string | null
  onSelectRun: (id: string) => void
  selectedRun?: Run
}

export function Sidebar({
  runs,
  selectedRunId,
  onSelectRun,
  selectedRun,
}: SidebarProps) {
  const onlineTools = new Set((selectedRun?.tool_runs ?? []).map((t) => t.tool))
  const connectors = CONNECTORS.map((c) => ({ ...c, online: onlineTools.has(c.tool) }))
  const onlineCount = connectors.filter((c) => c.online).length

  return (
    <aside className="flex w-64 shrink-0 flex-col gap-5 border-r border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            研究运行
          </h2>
          <span className="mono text-xs text-slate-400">
            {String(runs.length).padStart(2, '0')}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {runs.map((run) => {
            const active = run.id === selectedRunId
            return (
              <button
                key={run.id}
                onClick={() => onSelectRun(run.id)}
                className={cn(
                  'rounded-lg border p-3 text-left transition-colors',
                  active
                    ? 'border-teal-500 bg-teal-50 dark:border-teal-500 dark:bg-teal-900/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50',
                )}
              >
                <div className="truncate text-sm font-medium">{run.title}</div>
                <div className="mono mt-0.5 text-[11px] text-slate-400">
                  {runTag(run.id)} · {STATUS_LABEL[run.status]}
                </div>
                {run.status === 'running' && (
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full bg-teal-500"
                      style={{ width: `${run.progress}%` }}
                    />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            工具连接
          </h2>
          <span className="mono text-xs text-slate-400">
            {onlineCount}/{connectors.length}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {connectors.map((c) => (
            <div
              key={c.name}
              className="flex items-center justify-between text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    c.online
                      ? 'bg-emerald-500'
                      : 'bg-slate-300 dark:bg-slate-600',
                  )}
                />
                {c.name}
              </span>
              <Badge tone={c.online ? 'success' : 'muted'}>
                {c.online ? 'ONLINE' : 'SETUP'}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
