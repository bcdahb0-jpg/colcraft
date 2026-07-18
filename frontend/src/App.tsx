import { useEffect, useState } from 'react'
import { Topbar } from './components/Topbar'
import { Sidebar } from './components/Sidebar'
import { RunView } from './components/RunView'
import { Inspector } from './components/Inspector'
import { ToastProvider, useToast } from './components/Toast'
import { useTheme } from './hooks/useTheme'
import { exportRun, fetchHealth, fetchProjects, fetchRuns } from './api'
import type { Project, Run } from './types'

function AppInner() {
  const toast = useToast()
  const { dark, toggle } = useTheme()

  const [projects, setProjects] = useState<Project[]>([])
  const [runs, setRuns] = useState<Run[]>([])
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null)
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null)
  const [backendOnline, setBackendOnline] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [health, ps, rs] = await Promise.all([
          fetchHealth(),
          fetchProjects(),
          fetchRuns(),
        ])
        if (cancelled) return
        setBackendOnline(health.status === 'ok')
        setProjects(ps)
        setRuns(rs)
        const running = rs.find((r) => r.status === 'running')
        const sel = (running || rs[0])?.id ?? null
        setSelectedRunId(sel)
        const selRun = rs.find((r) => r.id === sel)
        setSelectedEvidenceId(selRun?.evidence?.[0]?.id ?? null)
      } catch {
        if (!cancelled) {
          setError('无法加载 API，请确认后端已启动（uvicorn app.main:app --reload）')
          setBackendOnline(false)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const selectedRun = runs.find((r) => r.id === selectedRunId) ?? null
  const project = selectedRun
    ? projects.find((p) => p.id === selectedRun.project_id)
    : projects[0]

  function handleSelectRun(id: string) {
    setSelectedRunId(id)
    const r = runs.find((x) => x.id === id)
    setSelectedEvidenceId(r?.evidence?.[0]?.id ?? null)
    toast.show(`已切换：${r?.title ?? id}`)
  }

  function handleExport() {
    if (!selectedRunId) return
    setExporting(true)
    exportRun(selectedRunId)
      .then((data) => {
        toast.show(`${data.artifact_name} 已创建 · ${data.formats.join(' / ')}`)
      })
      .catch(() => {
        toast.show('导出失败，请确认后端已启动')
      })
      .finally(() => setExporting(false))
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-slate-400">
        加载中…
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <Topbar
        project={project}
        backendOnline={backendOnline}
        dark={dark}
        onToggleTheme={toggle}
        onExport={handleExport}
        exporting={exporting}
      />
      {error && (
        <div className="bg-rose-50 px-5 py-2 text-xs text-rose-600 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          runs={runs}
          selectedRunId={selectedRunId}
          onSelectRun={handleSelectRun}
          selectedRun={selectedRun ?? undefined}
        />
        <main className="flex-1 overflow-hidden bg-slate-50 dark:bg-slate-950">
          {selectedRun ? (
            <RunView
              run={selectedRun}
              selectedEvidenceId={selectedEvidenceId}
              onSelectEvidence={setSelectedEvidenceId}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              暂无运行数据
            </div>
          )}
        </main>
        {selectedRun && (
          <Inspector run={selectedRun} selectedEvidenceId={selectedEvidenceId} />
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  )
}
