// 3dmol 官方 npm 包未携带 TypeScript 类型，这里给出最小声明。
// 仅声明本项目用到的 API，避免 any 扩散到业务代码。
declare module '3dmol' {
  interface ViewerOptions {
    backgroundColor?: string
    antialias?: boolean
    width?: number | string
    height?: number | string
  }

  interface StyleSpec {
    [key: string]: unknown
  }

  interface GLModel {
    setStyle(atomSel: Record<string, unknown> | null, style: StyleSpec): void
  }

  interface Viewer {
    addModel(data: string, format: string): GLModel
    setStyle(atomSel: Record<string, unknown> | null, style: StyleSpec): void
    setBackgroundColor(color: string): void
    zoomTo(): void
    render(): void
    clear(): void
    resize(): void
    removeAllModels(): void
  }

  export function createViewer(
    element: HTMLElement | string,
    options?: ViewerOptions,
  ): Viewer

  const _default: {
    createViewer: typeof createViewer
  }
  export default _default
}
