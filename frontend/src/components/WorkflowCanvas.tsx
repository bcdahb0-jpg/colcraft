import { useMemo } from 'react'
import { Background, Controls, ReactFlow, type Edge, type Node } from 'reactflow'
import 'reactflow/dist/style.css'
import type { Run } from '../types'

interface WorkflowCanvasProps {
  run: Run
}

type Status = 'done' | 'current' | 'queued'

const STEPS = [
  { id: 'search', label: '检索文献', tool: 'semantic_search' },
  { id: 'extract', label: '提取证据', tool: 'evidence_extract' },
  { id: 'standardize', label: '标准化结构', tool: 'rdkit_standardize' },
  { id: 'review', label: '人工审核与导出', tool: null as string | null },
]

const TAG: Record<Status, string> = {
  done: 'DONE',
  current: 'RUNNING',
  queued: 'QUEUED',
}

const COLORS: Record<Status, { border: string; background: string }> = {
  done: { border: '#10b981', background: '#ecfdf5' },
  current: { border: '#14b8a6', background: '#f0fdfa' },
  queued: { border: '#cbd5e1', background: '#ffffff' },
}

export function WorkflowCanvas({ run }: WorkflowCanvasProps) {
  const { nodes, edges } = useMemo(() => {
    const done = new Set(run.tool_runs.map((t) => t.tool))
    const statusOf = (i: number): Status => {
      switch (i) {
        case 0:
          return done.has('semantic_search') ? 'done' : 'queued'
        case 1:
          return done.has('evidence_extract') ? 'done' : 'queued'
        case 2:
          return done.has('rdkit_standardize')
            ? 'done'
            : run.status === 'running'
              ? 'current'
              : 'queued'
        case 3:
          return run.status === 'succeeded' ? 'done' : 'queued'
        default:
          return 'queued'
      }
    }

    const ns: Node[] = STEPS.map((s, i) => {
      const st = statusOf(i)
      return {
        id: s.id,
        position: { x: i * 250, y: 40 },
        data: { label: `${s.label} · ${TAG[st]}` },
        style: {
          border: `2px solid ${COLORS[st].border}`,
          background: COLORS[st].background,
          borderRadius: 10,
          padding: 10,
          width: 200,
          fontSize: 13,
          fontWeight: 600,
        },
      }
    })

    const es: Edge[] = STEPS.slice(0, -1).map((s, i) => ({
      id: `e${i}`,
      source: s.id,
      target: STEPS[i + 1].id,
      animated: statusOf(i + 1) === 'current',
      style: { stroke: '#94a3b8' },
    }))

    return { nodes: ns, edges: es }
  }, [run])

  return (
    <div className="h-80 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
