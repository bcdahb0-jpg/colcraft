import { useState } from 'react'
import { Pipeline } from './Pipeline'
import { EvidenceList } from './EvidenceList'
import { ToolLogs } from './ToolLogs'
import { MoleculeViewer } from './MoleculeViewer'
import { WorkflowCanvas } from './WorkflowCanvas'
import { Tabs, type TabItem } from './ui/Tabs'
import { useToast } from './Toast'
import { runTag } from '../constants'
import type { Run } from '../types'

interface RunViewProps {
  run: Run
  selectedEvidenceId: string | null
  onSelectEvidence: (id: string) => void
}

export function RunView({
  run,
  selectedEvidenceId,
  onSelectEvidence,
}: RunViewProps) {
  const [tab, setTab] = useState('overview')
  const toast = useToast()
  const firstMol = run.molecules[0]

  const tabs: TabItem[] = [
    { id: 'overview', label: '概览' },
    { id: 'evidence', label: '证据表', count: run.evidence.length },
    { id: 'molecules', label: '化学对象', count: run.molecules.length },
    { id: 'logs', label: '工具日志', count: run.tool_runs.length },
    { id: 'workflow', label: '工作流' },
  ]

  return (
    <div className="flex h-full flex-col">
      {/* 运行标题 */}
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="mono text-[11px] uppercase tracking-wide text-teal-600 dark:text-teal-400">
          RESEARCH RUN / {runTag(run.id)}
        </div>
        <h1 className="mt-1 text-xl font-semibold">{run.title}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{run.question}</p>
      </div>

      {/* 标签页 */}
      <div className="px-5 pt-3">
        <Tabs tabs={tabs} active={tab} onChange={setTab} />
      </div>

      {/* 面板内容 */}
      <div className="flex-1 overflow-auto p-5">
        {tab === 'overview' && (
          <div className="flex flex-col gap-5">
            <Pipeline run={run} />
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <h2 className="mb-2 text-sm font-semibold">结论与证据</h2>
                <EvidenceList
                  evidence={run.evidence}
                  selectedId={selectedEvidenceId}
                  onSelect={onSelectEvidence}
                />
              </div>
              <div>
                <h2 className="mb-2 text-sm font-semibold">候选分子</h2>
                {firstMol ? (
                  <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="text-sm font-medium">{firstMol.name}</div>
                    <div className="mono mt-1 break-all text-[11px] text-slate-400">
                      {firstMol.smiles}
                    </div>
                    <button
                      onClick={() => toast.show('候选已加入结构审核队列')}
                      className="mt-2 text-xs text-teal-600 dark:text-teal-400"
                    >
                      打开审核 →
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400 dark:border-slate-700">
                    暂无结构化分子对象
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'evidence' && (
          <EvidenceList
            evidence={run.evidence}
            selectedId={selectedEvidenceId}
            onSelect={onSelectEvidence}
          />
        )}

        {tab === 'molecules' && (
          <div className="flex flex-col gap-4">
            {firstMol ? (
              <MoleculeViewer molecule={firstMol} />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400 dark:border-slate-700">
                暂无结构化分子对象。运行完成结构标准化后，此处会显示候选分子与 3D 结构。
              </div>
            )}
            {run.molecules.length > 0 && (
              <div className="flex flex-col gap-2">
                {run.molecules.map((m, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{m.name}</span>
                      <span className="mono text-[11px] text-slate-400">
                        {m.review_status === 'confirmed' ? 'CONFIRMED' : 'NEEDS REVIEW'}
                      </span>
                    </div>
                    <div className="mono mt-1 break-all text-[11px] text-slate-400">{m.smiles}</div>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {Object.entries(m.properties).map(([k, v]) => (
                        <div key={k} className="text-center">
                          <div className="text-sm font-semibold">{v}</div>
                          <div className="text-[10px] text-slate-400">{k}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'logs' && <ToolLogs toolRuns={run.tool_runs} />}

        {tab === 'workflow' && <WorkflowCanvas run={run} />}
      </div>
    </div>
  )
}
