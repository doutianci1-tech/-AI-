/**
 * Theme system — lets the child pick their own color scheme.
 *
 * Themes are applied via CSS custom properties on <html>.
 * The selected theme persists in localStorage.
 */

export interface ThemeConfig {
  id: string
  name: string
  emoji: string
  /** CSS var names: --theme-brand-50, --theme-dark-900, etc. */
  vars: Record<string, string>
}

export const THEMES: ThemeConfig[] = [
  {
    id: 'purple',
    name: '魔法紫',
    emoji: '💜',
    vars: {
      '--theme-brand-50': '#F5F3FF',
      '--theme-brand-100': '#EDE9FE',
      '--theme-brand-200': '#DDD6FE',
      '--theme-brand-300': '#C4B5FD',
      '--theme-brand-400': '#A78BFA',
      '--theme-brand-500': '#8B5CF6',
      '--theme-brand-600': '#7C3AED',
      '--theme-brand-700': '#6D28D9',
      '--theme-brand-800': '#5B21B6',
      '--theme-brand-900': '#4C1D95',
      '--theme-dark-700': '#4338CA',
      '--theme-dark-800': '#312E81',
      '--theme-dark-900': '#1E1B4B',
    },
  },
  {
    id: 'ocean',
    name: '海洋蓝',
    emoji: '🌊',
    vars: {
      '--theme-brand-50': '#EFF6FF',
      '--theme-brand-100': '#DBEAFE',
      '--theme-brand-200': '#BFDBFE',
      '--theme-brand-300': '#93C5FD',
      '--theme-brand-400': '#60A5FA',
      '--theme-brand-500': '#3B82F6',
      '--theme-brand-600': '#2563EB',
      '--theme-brand-700': '#1D4ED8',
      '--theme-brand-800': '#1E40AF',
      '--theme-brand-900': '#1E3A5F',
      '--theme-dark-700': '#1E40AF',
      '--theme-dark-800': '#1E3A5F',
      '--theme-dark-900': '#0F172A',
    },
  },
  {
    id: 'forest',
    name: '森林绿',
    emoji: '🌿',
    vars: {
      '--theme-brand-50': '#ECFDF5',
      '--theme-brand-100': '#D1FAE5',
      '--theme-brand-200': '#A7F3D0',
      '--theme-brand-300': '#6EE7B7',
      '--theme-brand-400': '#34D399',
      '--theme-brand-500': '#10B981',
      '--theme-brand-600': '#059669',
      '--theme-brand-700': '#047857',
      '--theme-brand-800': '#065F46',
      '--theme-brand-900': '#064E3B',
      '--theme-dark-700': '#047857',
      '--theme-dark-800': '#065F46',
      '--theme-dark-900': '#064E3B',
    },
  },
  {
    id: 'sakura',
    name: '樱花粉',
    emoji: '🌸',
    vars: {
      '--theme-brand-50': '#FDF2F8',
      '--theme-brand-100': '#FCE7F3',
      '--theme-brand-200': '#FBCFE8',
      '--theme-brand-300': '#F9A8D4',
      '--theme-brand-400': '#F472B6',
      '--theme-brand-500': '#EC4899',
      '--theme-brand-600': '#DB2777',
      '--theme-brand-700': '#BE185D',
      '--theme-brand-800': '#9D174D',
      '--theme-brand-900': '#831843',
      '--theme-dark-700': '#BE185D',
      '--theme-dark-800': '#9D174D',
      '--theme-dark-900': '#4C0519',
    },
  },
  {
    id: 'sunset',
    name: '日落橙',
    emoji: '🌅',
    vars: {
      '--theme-brand-50': '#FFF7ED',
      '--theme-brand-100': '#FFEDD5',
      '--theme-brand-200': '#FED7AA',
      '--theme-brand-300': '#FDBA74',
      '--theme-brand-400': '#FB923C',
      '--theme-brand-500': '#F97316',
      '--theme-brand-600': '#EA580C',
      '--theme-brand-700': '#C2410C',
      '--theme-brand-800': '#9A3412',
      '--theme-brand-900': '#7C2D12',
      '--theme-dark-700': '#C2410C',
      '--theme-dark-800': '#9A3412',
      '--theme-dark-900': '#431407',
    },
  },
]

const STORAGE_KEY = 'xiaoyu_theme'

export function getTheme(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'purple'
  } catch {
    return 'purple'
  }
}

export function setTheme(themeId: string): void {
  const theme = THEMES.find((t) => t.id === themeId)
  if (!theme) return

  // Apply CSS custom properties to <html>
  const root = document.documentElement
  for (const [prop, value] of Object.entries(theme.vars)) {
    root.style.setProperty(prop, value)
  }
  root.setAttribute('data-theme', themeId)

  // Persist
  try {
    localStorage.setItem(STORAGE_KEY, themeId)
  } catch {
    // ignore
  }
}

/** Call once on app init to restore saved theme */
export function initTheme(): void {
  const saved = getTheme()
  setTheme(saved)
}
