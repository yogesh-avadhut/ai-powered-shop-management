import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLang } from '../../context/LanguageContext'
import { ThemeDropdown } from './ThemeDropdown'

const SHOP = 'New Gurukrupa Kirana Stores'

const navItems = [
  { path: '/dashboard',    key: 'dashboard',  icon: '⊞', section: 'main' },
  { path: '/billing',      key: 'billing',    icon: '◈', section: 'main' },
  { path: '/purchases',    key: 'purchases',  icon: '🛒', section: 'main' },
  { path: '/products',     key: 'products',   icon: '▦', section: 'main' },
  { path: '/customers',    key: 'customers',  icon: '◉', section: 'crm' },
  { path: '/suppliers',    key: 'suppliers',  icon: '◎', section: 'crm' },
  { path: '/payments',     key: 'payments',   icon: '⊕', section: 'finance' },
  { path: '/return-items', key: 'returns',    icon: '↺', section: 'finance' },
  { path: '/inventory',    key: 'inventory',  icon: '▤', section: 'ops' },
  { path: '/reports',      key: 'reports',    icon: '◫', section: 'ops' },
  { path: '/users',        key: 'users',      icon: '◐', section: 'settings' },
]

const sectionLabels: Record<string, string> = {
  main: 'MAIN MENU',
  crm: 'CRM',
  finance: 'FINANCE',
  ops: 'OPERATIONS',
  settings: 'SETTINGS'
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { t, lang, setLang } = useLang()

  const grouped = navItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = []
    acc[item.section].push(item)
    return acc
  }, {} as Record<string, typeof navItems>)

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--app-bg)' }}>

      {/* ── Sidebar ── */}
      <aside
        className="flex flex-col flex-shrink-0 transition-all duration-300"
        style={{
          width: collapsed ? 56 : 220,
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-3 py-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ background: 'var(--primary)' }}
          >
            G
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-white text-xs font-semibold truncate">{SHOP}</p>
              <p className="text-xs opacity-40" style={{ color: 'var(--sidebar-text)' }}>Barshi</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2">
          {Object.entries(grouped).map(([sec, items]) => (
            <div key={sec} className="mb-1">
              {!collapsed && (
                <p className="text-[9px] font-bold tracking-widest px-4 py-2 opacity-30"
                  style={{ color: 'var(--sidebar-text)' }}>
                  {sectionLabels[sec]}
                </p>
              )}
              {items.map(item => {
                const active = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="flex items-center gap-3 mx-2 px-2 py-2 rounded-lg text-sm transition-all mb-0.5"
                    style={{
                      background: active ? 'var(--sidebar-active)' : 'transparent',
                      color: active ? 'var(--sidebar-text-active)' : 'var(--sidebar-text)',
                    }}
                  >
                    <span className="text-base flex-shrink-0">{item.icon}</span>
                    {!collapsed && (
                      <span className="font-medium truncate text-xs">{t(item.key)}</span>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* Collapse */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="py-3 text-xs flex items-center justify-center transition-colors"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--sidebar-text)',
            opacity: 0.4
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '0.4'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </aside>

      {/* ── Main area ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden"
        style={{ background: 'var(--app-bg)' }}>

        {/* Header */}
        <header
          className="px-5 py-2.5 flex items-center justify-between flex-shrink-0"
          style={{
            background: 'var(--header-bg)',
            borderBottom: '1px solid var(--header-border)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              {SHOP} — Barshi
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </p>
          </div>

          <div className="flex items-center gap-3">

            {/* Theme Dropdown */}
            <ThemeDropdown />

            {/* Language Switcher */}
            <select
              value={lang}
              onChange={e => setLang(e.target.value as any)}
              className="text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 transition-all"
              style={{
                background: 'var(--app-bg)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--divider)',
                outlineColor: 'var(--focus-ring)'
              }}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="mr">मराठी</option>
            </select>

            {/* User info */}
            <div className="text-right">
              <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Admin</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>System User</p>
            </div>

            {/* Avatar */}
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ background: 'var(--primary)' }}
            >
              A
            </div>

          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5"
          style={{ background: 'var(--app-bg)' }}>
          {children}
        </main>

        {/* Footer */}
        <footer
          className="px-5 py-1.5 text-xs text-center flex-shrink-0"
          style={{
            background: 'var(--header-bg)',
            borderTop: '1px solid var(--divider)',
            color: 'var(--text-muted)'
          }}
        >
          © {new Date().getFullYear()} {SHOP}, Barshi — POS v2.0
        </footer>

      </div>
    </div>
  )
}