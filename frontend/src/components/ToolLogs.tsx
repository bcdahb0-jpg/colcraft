import { cn } from '../lib/cn'
import type { ToolRun, ToolRunStatus } from '../types'

interface ToolLogsProps {
  toolRuns: ToolRun[]
}

const statusMeta: Record<ToolRunStatus, { cls: string; icon: string }> = {
  succeeded: { cls: 'bg-emerald-500', icon: '✓' },
  warning: { cls: 'bg-amber-500', icon: '!' },
  failed: { cls: 'bg-rose-500', icon: '✕' },
}

export function ToolLogs({ toolRuns }: ToolLogsProps) {
  if (!toolRuns || toolRuns.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
        暂无工具运行记录。
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1.5">
      {toolRuns.map((t, i) => {
        const meta = statusMeta[t.status]
        return (
          <div
            key={`${t.tool}-${i}`}
            className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-800"
          >
            <span
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white',
                meta.cls,
              )}
            >
              {meta.icon}
            </span>
            <span className="mono text-xs text-slate-500 dark:text-slate-400">{t.tool}</span>
            <span className="flex-1 truncate text-slate-600 dark:text-slate-300">
              {t.summary}
            </span>
            <span className="mono text-xs text-slate-400">{t.duration_seconds}s</span>
          </div>
        )
      })}
    </div>
  )
}
