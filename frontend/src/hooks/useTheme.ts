import { useEffect, useState } from 'react'

// 深色实验室模式：在 <html> 上切换 .dark，配合 Tailwind @custom-variant。
// 偏好持久化到 localStorage，与后端无关。
export function useTheme() {
  const [dark, setDark] = useState<boolean>(
    () => localStorage.getItem('colcraft-theme') === 'dark',
  )

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    localStorage.setItem('colcraft-theme', dark ? 'dark' : 'light')
  }, [dark])

  const toggle = () => setDark((d) => !d)
  return { dark, toggle }
}
