import { useSyncExternalStore } from 'react'

function subscribe(listener: () => void) {
  window.addEventListener('themechange', listener)
  return () => window.removeEventListener('themechange', listener)
}
const isDark = () => document.body.classList.contains('dark-mode')
const initial = () => false

export function useDarkMode() {
  const isDarkMode = useSyncExternalStore(subscribe, isDark, initial)
  function toggleDarkMode() {
    const dark = !isDark()
    document.body.classList.toggle('dark-mode', dark)
    try {
      localStorage.setItem('darkMode', String(dark))
    } catch {
      /* Private browsing */
    }
    window.dispatchEvent(new Event('themechange'))
  }
  return { isDarkMode, toggleDarkMode }
}
