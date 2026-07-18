import { Button } from './ui/Button'
import { Badge } from './ui/Badge'
import type { Project } from '../types'

interface TopbarProps {
  project?: Project
  backendOnline: boolean
  dark: boolean
  onToggleTheme: () => void
  onExport: () => void
  exporting?: boolean
}

export function Topbar({
  project,
  backendOnline,
  dark,
  onToggleTheme,
  onExport,
  exporting,
}: TopbarProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 font-bold text-white">
          C
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold">ColCraft</span>
            {project && (
              <span className="truncate text-slate-500 dark:text-slate-400">
                · {project.name}
              </span>
            )}
          </div>
          {project && (
            <div className="mono text-[11px] text-slate-400">
              {project.id.toUpperCase()}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Badge tone={backendOnline ? 'success' : 'danger'}>
          {backendOnline ? '后端已连接' : '后端未连接'}
        </Badge>
        <Button variant="ghost" size="sm" onClick={onToggleTheme} aria-label="切换主题">
          {dark ? '☀ 浅色' : '🌙 深色'}
        </Button>
        <Button size="sm" onClick={onExport} disabled={exporting}>
          {exporting ? '导出中…' : '导出研究包'}
        </Button>
      </div>
    </header>
  )
}
