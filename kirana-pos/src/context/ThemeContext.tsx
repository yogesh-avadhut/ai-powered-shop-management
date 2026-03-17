import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export const themes: Record<string, { label: string; emoji: string; vars: Record<string, string> }> = {

  'corporate-blue': {
    label: 'Corporate Blue', emoji: '🏦',
    vars: {
      '--primary':             '#2563EB',
      '--primary-dark':        '#1D4ED8',
      '--primary-light':       '#93C5FD',
      '--sidebar-bg':          '#1E3A5F',
      '--sidebar-hover':       '#264A75',
      '--sidebar-active':      '#2563EB',
      '--sidebar-text':        '#93C5FD',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#2563EB',
      '--badge-bg':            '#DBEAFE',
      '--badge-text':          '#1D4ED8',
      // ─── App background & cards ───
      '--app-bg':              '#EFF6FF',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#BFDBFE',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#BFDBFE',
      '--table-header-bg':     '#EFF6FF',
      '--table-row-hover':     '#EFF6FF',
      '--text-primary':        '#1E3A5F',
      '--text-secondary':      '#3B6A9E',
      '--text-muted':          '#6B9DC8',
      '--divider':             '#BFDBFE',
    }
  },

  'sage-green': {
    label: 'Sage Green', emoji: '🌿',
    vars: {
      '--primary':             '#059669',
      '--primary-dark':        '#047857',
      '--primary-light':       '#6EE7B7',
      '--sidebar-bg':          '#1A3C34',
      '--sidebar-hover':       '#214D42',
      '--sidebar-active':      '#059669',
      '--sidebar-text':        '#6EE7B7',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#059669',
      '--badge-bg':            '#D1FAE5',
      '--badge-text':          '#047857',
      '--app-bg':              '#ECFDF5',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#A7F3D0',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#A7F3D0',
      '--table-header-bg':     '#ECFDF5',
      '--table-row-hover':     '#ECFDF5',
      '--text-primary':        '#1A3C34',
      '--text-secondary':      '#065F46',
      '--text-muted':          '#34846A',
      '--divider':             '#A7F3D0',
    }
  },

  'deep-slate': {
    label: 'Deep Slate', emoji: '🪨',
    vars: {
      '--primary':             '#6366F1',
      '--primary-dark':        '#4F46E5',
      '--primary-light':       '#A5B4FC',
      '--sidebar-bg':          '#1E293B',
      '--sidebar-hover':       '#273548',
      '--sidebar-active':      '#6366F1',
      '--sidebar-text':        '#94A3B8',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#6366F1',
      '--badge-bg':            '#EEF2FF',
      '--badge-text':          '#4F46E5',
      '--app-bg':              '#F1F5F9',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#E2E8F0',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#E2E8F0',
      '--table-header-bg':     '#F8FAFC',
      '--table-row-hover':     '#F8FAFC',
      '--text-primary':        '#1E293B',
      '--text-secondary':      '#334155',
      '--text-muted':          '#64748B',
      '--divider':             '#E2E8F0',
    }
  },

  'warm-walnut': {
    label: 'Warm Walnut', emoji: '🪵',
    vars: {
      '--primary':             '#B45309',
      '--primary-dark':        '#92400E',
      '--primary-light':       '#FCD34D',
      '--sidebar-bg':          '#44270E',
      '--sidebar-hover':       '#593515',
      '--sidebar-active':      '#B45309',
      '--sidebar-text':        '#FDE68A',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#B45309',
      '--badge-bg':            '#FEF3C7',
      '--badge-text':          '#92400E',
      '--app-bg':              '#FFFBEB',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#FDE68A',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#FDE68A',
      '--table-header-bg':     '#FFFBEB',
      '--table-row-hover':     '#FFFBEB',
      '--text-primary':        '#44270E',
      '--text-secondary':      '#78350F',
      '--text-muted':          '#B45309',
      '--divider':             '#FDE68A',
    }
  },

  'steel-teal': {
    label: 'Steel Teal', emoji: '🔧',
    vars: {
      '--primary':             '#0891B2',
      '--primary-dark':        '#0E7490',
      '--primary-light':       '#67E8F9',
      '--sidebar-bg':          '#164E63',
      '--sidebar-hover':       '#1E6478',
      '--sidebar-active':      '#0891B2',
      '--sidebar-text':        '#A5F3FC',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#0891B2',
      '--badge-bg':            '#CFFAFE',
      '--badge-text':          '#0E7490',
      '--app-bg':              '#ECFEFF',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#A5F3FC',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#A5F3FC',
      '--table-header-bg':     '#ECFEFF',
      '--table-row-hover':     '#ECFEFF',
      '--text-primary':        '#164E63',
      '--text-secondary':      '#155E75',
      '--text-muted':          '#0E7490',
      '--divider':             '#A5F3FC',
    }
  },

  'muted-plum': {
    label: 'Muted Plum', emoji: '🍇',
    vars: {
      '--primary':             '#7C3AED',
      '--primary-dark':        '#6D28D9',
      '--primary-light':       '#C4B5FD',
      '--sidebar-bg':          '#3B1F6B',
      '--sidebar-hover':       '#4A2882',
      '--sidebar-active':      '#7C3AED',
      '--sidebar-text':        '#DDD6FE',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#7C3AED',
      '--badge-bg':            '#EDE9FE',
      '--badge-text':          '#6D28D9',
      '--app-bg':              '#F5F3FF',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#DDD6FE',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#DDD6FE',
      '--table-header-bg':     '#F5F3FF',
      '--table-row-hover':     '#F5F3FF',
      '--text-primary':        '#3B1F6B',
      '--text-secondary':      '#5B21B6',
      '--text-muted':          '#7C3AED',
      '--divider':             '#DDD6FE',
    }
  },

  'charcoal-rose': {
    label: 'Charcoal Rose', emoji: '🥀',
    vars: {
      '--primary':             '#BE185D',
      '--primary-dark':        '#9D174D',
      '--primary-light':       '#F9A8D4',
      '--sidebar-bg':          '#4A1230',
      '--sidebar-hover':       '#5E173D',
      '--sidebar-active':      '#BE185D',
      '--sidebar-text':        '#FBCFE8',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#BE185D',
      '--badge-bg':            '#FCE7F3',
      '--badge-text':          '#9D174D',
      '--app-bg':              '#FDF2F8',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#FBCFE8',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#FBCFE8',
      '--table-header-bg':     '#FDF2F8',
      '--table-row-hover':     '#FDF2F8',
      '--text-primary':        '#4A1230',
      '--text-secondary':      '#831843',
      '--text-muted':          '#BE185D',
      '--divider':             '#FBCFE8',
    }
  },

  'olive-dusk': {
    label: 'Olive Dusk', emoji: '🫒',
    vars: {
      '--primary':             '#65A30D',
      '--primary-dark':        '#4D7C0F',
      '--primary-light':       '#BEF264',
      '--sidebar-bg':          '#1A2E05',
      '--sidebar-hover':       '#243D07',
      '--sidebar-active':      '#65A30D',
      '--sidebar-text':        '#D9F99D',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#65A30D',
      '--badge-bg':            '#F7FEE7',
      '--badge-text':          '#4D7C0F',
      '--app-bg':              '#F7FEE7',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#D9F99D',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#D9F99D',
      '--table-header-bg':     '#F7FEE7',
      '--table-row-hover':     '#F7FEE7',
      '--text-primary':        '#1A2E05',
      '--text-secondary':      '#365314',
      '--text-muted':          '#65A30D',
      '--divider':             '#D9F99D',
    }
  },

  'midnight-navy': {
    label: 'Midnight Navy', emoji: '🌃',
    vars: {
      '--primary':             '#3B82F6',
      '--primary-dark':        '#2563EB',
      '--primary-light':       '#BFDBFE',
      '--sidebar-bg':          '#0F1B35',
      '--sidebar-hover':       '#162445',
      '--sidebar-active':      '#3B82F6',
      '--sidebar-text':        '#93C5FD',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#3B82F6',
      '--badge-bg':            '#EFF6FF',
      '--badge-text':          '#2563EB',
      '--app-bg':              '#EFF6FF',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#BFDBFE',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#BFDBFE',
      '--table-header-bg':     '#EFF6FF',
      '--table-row-hover':     '#EFF6FF',
      '--text-primary':        '#0F1B35',
      '--text-secondary':      '#1E3A5F',
      '--text-muted':          '#3B82F6',
      '--divider':             '#BFDBFE',
    }
  },

  'terracotta': {
    label: 'Terracotta', emoji: '🏺',
    vars: {
      '--primary':             '#C2410C',
      '--primary-dark':        '#9A3412',
      '--primary-light':       '#FDBA74',
      '--sidebar-bg':          '#431407',
      '--sidebar-hover':       '#571A09',
      '--sidebar-active':      '#C2410C',
      '--sidebar-text':        '#FED7AA',
      '--sidebar-text-active': '#FFFFFF',
      '--focus-ring':          '#C2410C',
      '--badge-bg':            '#FFF7ED',
      '--badge-text':          '#9A3412',
      '--app-bg':              '#FFF7ED',
      '--card-bg':             '#FFFFFF',
      '--card-border':         '#FED7AA',
      '--header-bg':           '#FFFFFF',
      '--header-border':       '#FED7AA',
      '--table-header-bg':     '#FFF7ED',
      '--table-row-hover':     '#FFF7ED',
      '--text-primary':        '#431407',
      '--text-secondary':      '#7C2D12',
      '--text-muted':          '#C2410C',
      '--divider':             '#FED7AA',
    }
  },

}

export const themeKeys = Object.keys(themes)

interface ThemeCtx { themeKey: string; setThemeKey: (k: string) => void }
const ThemeContext = createContext<ThemeCtx>({ themeKey: themeKeys[0], setThemeKey: () => {} })

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeKey, setThemeKeyState] = useState(
    () => localStorage.getItem('kirana_theme') || themeKeys[0]
  )

  const setThemeKey = (k: string) => {
    setThemeKeyState(k)
    localStorage.setItem('kirana_theme', k)
  }

  useEffect(() => {
    const t = themes[themeKey] || themes[themeKeys[0]]
    Object.entries(t.vars).forEach(([key, val]) => {
      document.documentElement.style.setProperty(key, val)
    })
  }, [themeKey])

  return (
    <ThemeContext.Provider value={{ themeKey, setThemeKey }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)