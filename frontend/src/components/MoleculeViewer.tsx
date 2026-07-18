import { useEffect, useRef, useState } from 'react'
import { Button } from './ui/Button'
import { useToast } from './Toast'
import type { Molecule } from '../types'

interface MoleculeViewerProps {
  molecule: Molecule
}

// 用 3Dmol.js 基于 SMILES 渲染 3D 分子。
// 采用动态 import，避免拖累首屏；WebGL / 离线不可用时降级为占位。
export function MoleculeViewer({ molecule }: MoleculeViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<unknown>(null)
  const [failed, setFailed] = useState(false)
  const toast = useToast()

  useEffect(() => {
    let cancelled = false

    async function render() {
      const el = containerRef.current
      if (!el) return
      try {
        const $3Dmol = (await import('3dmol')).default
        if (cancelled) return
        el.innerHTML = ''
        const viewer = $3Dmol.createViewer(el, { backgroundColor: 'transparent' })
        viewer.addModel(molecule.smiles, 'smi')
        viewer.setStyle(
          {},
          { stick: { colorscheme: 'Jmol' }, sphere: { scale: 0.3 } },
        )
        viewer.zoomTo()
        viewer.render()
        viewerRef.current = viewer
      } catch {
        if (!cancelled) setFailed(true)
      }
    }

    render()
    return () => {
      cancelled = true
      try {
        const v = viewerRef.current as { clear?: () => void } | null
        v?.clear?.()
      } catch {
        /* noop */
      }
      viewerRef.current = null
    }
  }, [molecule.smiles])

  function copySmiles() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(molecule.smiles).then(
        () => toast.show('规范化 SMILES 已复制'),
        () => toast.show('SMILES: ' + molecule.smiles),
      )
    } else {
      toast.show('SMILES: ' + molecule.smiles)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold">{molecule.name}</div>
          <div className="mono mt-0.5 truncate text-[11px] text-slate-400">
            SMILES ·{' '}
            {molecule.smiles.length > 40
              ? molecule.smiles.slice(0, 40) + '…'
              : molecule.smiles}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={copySmiles}>
          复制 SMILES
        </Button>
      </div>
      <div className="relative h-72 w-full overflow-hidden rounded-lg bg-slate-50 dark:bg-slate-800/40">
        {failed ? (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-center text-sm text-slate-400">
            <span>无法加载 3D 渲染（需要 WebGL / 离线环境）</span>
            <span className="mono text-[11px]">{molecule.smiles}</span>
          </div>
        ) : (
          <div ref={containerRef} className="h-full w-full" />
        )}
      </div>
    </div>
  )
}
