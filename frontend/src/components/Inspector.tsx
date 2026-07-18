import { Button } from './ui/Button'
import { useToast } from './Toast'
import type { Run } from '../types'

interface InspectorProps {
  run: Run
  selectedEvidenceId: string | null
}

export function Inspector({ run, selectedEvidenceId }: InspectorProps) {
  const toast = useToast()
  const ev = (run.evidence || []).find((e) => e.id === selectedEvidenceId)
  const needs = (run.evidence || []).filter((e) => e.review_status === 'needs_review').length

  function copyBibtex() {
    if (!ev || !ev.source) {
      toast.show('当前证据无文献来源，无法生成 BibTeX')
      return
    }
    const s = ev.source
    const key = (s.title || 'ref').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)
    const bib = `@article{${key},\n  title={${s.title}},\n  journal={${s.venue}},\n  year={${s.year}}${s.doi ? `,\n  doi={${s.doi}}` : ''}\n}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(bib).then(
        () => toast.show('BibTeX 已复制'),
        () => toast.show('BibTeX:\n' + bib),
      )
    } else {
      toast.show('BibTeX:\n' + bib)
    }
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col gap-4 border-l border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
      <div>
        <div className="mono text-[11px] uppercase tracking-wide text-slate-400">
          {ev ? `SELECTED SOURCE / ${ev.id}` : 'SELECTED SOURCE'}
        </div>
        <h3 className="mt-1 text-base font-semibold">
          {ev?.source ? ev.source.title : '工具 / 模型产出'}
        </h3>
        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {ev?.source
            ? `${ev.source.venue} ${ev.source.year} · DOI ${ev.source.doi || '未解析'}`
            : '工具运行记录'}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800">
        <p>{ev?.claim ?? '—'}</p>
        {ev?.source && (
          <div className="mono mt-2 text-[11px] text-slate-400">{ev.source.locator}</div>
        )}
      </div>

      <Button variant="outline" size="sm" onClick={copyBibtex}>
        复制 BibTeX
      </Button>

      <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
        {needs > 0
          ? `${needs} 条结论需要人工确认。导出时将自动附加不确定性说明。`
          : '全部结论已确认，可直接导出研究包。'}
      </div>
    </aside>
  )
}
