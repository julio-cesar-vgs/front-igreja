'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTheme } from 'next-themes'

const PREFS_STORAGE_KEY = 'igreja_ui_prefs_v1'
const PREFS_EVENT = 'igreja-ui-prefs-change'

interface StoredPrefs {
  highContrast: boolean
  largeFont: boolean
}

function readStoredPrefs(): StoredPrefs {
  if (typeof window === 'undefined') {
    return { highContrast: false, largeFont: false }
  }
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY)
    if (!raw) return { highContrast: false, largeFont: false }
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>
    return {
      highContrast: Boolean(parsed.highContrast),
      largeFont: Boolean(parsed.largeFont),
    }
  } catch {
    return { highContrast: false, largeFont: false }
  }
}

function applyDomPrefs(prefs: StoredPrefs) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('high-contrast', prefs.highContrast)
  document.documentElement.style.fontSize = prefs.largeFont ? '115%' : ''
}

function persistPrefs(prefs: StoredPrefs) {
  applyDomPrefs(prefs)
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs))
    window.dispatchEvent(new CustomEvent<StoredPrefs>(PREFS_EVENT, { detail: prefs }))
  } catch {
    // Ignora ambientes sem suporte a localStorage
  }
}

export function useUiPreferences() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [prefs, setPrefs] = useState<StoredPrefs>({ highContrast: false, largeFont: false })

  useEffect(() => {
    setMounted(true)
    const initial = readStoredPrefs()
    setPrefs(initial)
    applyDomPrefs(initial)

    const onSync = (event: Event) => {
      const custom = event as CustomEvent<StoredPrefs>
      if (custom.detail) {
        setPrefs(custom.detail)
        applyDomPrefs(custom.detail)
      }
    }
    window.addEventListener(PREFS_EVENT, onSync)
    return () => window.removeEventListener(PREFS_EVENT, onSync)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  const toggleDark = useCallback(() => {
    const nextDark = !isDark
    if (nextDark && prefs.highContrast) {
      const updated = { ...prefs, highContrast: false }
      setPrefs(updated)
      persistPrefs(updated)
    }
    setTheme(nextDark ? 'dark' : 'light')
  }, [isDark, prefs, setTheme])

  const toggleHighContrast = useCallback(() => {
    const nextHc = !prefs.highContrast
    const updated = { ...prefs, highContrast: nextHc }
    setPrefs(updated)
    persistPrefs(updated)
    if (nextHc && isDark) {
      setTheme('light')
    }
  }, [isDark, prefs, setTheme])

  const toggleLargeFont = useCallback(() => {
    const updated = { ...prefs, largeFont: !prefs.largeFont }
    setPrefs(updated)
    persistPrefs(updated)
  }, [prefs])

  return {
    mounted,
    isDark,
    highContrast: prefs.highContrast,
    largeFont: prefs.largeFont,
    toggleDark,
    toggleHighContrast,
    toggleLargeFont,
  }
}
