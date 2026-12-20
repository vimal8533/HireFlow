import type { ReactNode } from 'react'
import type { NavItem } from '../../types/dashboard'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

interface AppShellProps {
  navItems: NavItem[]
  sidebarCollapsed: boolean
  onToggleSidebar: () => void
  title: string
  isDark: boolean
  onToggleTheme: () => void
  onPostRole: () => void
  children: ReactNode
}

export function AppShell({
  navItems,
  sidebarCollapsed,
  onToggleSidebar,
  title,
  isDark,
  onToggleTheme,
  onPostRole,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar items={navItems} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebar} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          onPostRole={onPostRole}
        />
        <main className="flex-1 p-gutter-lg lg:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg max-w-[1360px] w-full mx-auto items-start">
          {children}
        </main>
      </div>
    </div>
  )
}
