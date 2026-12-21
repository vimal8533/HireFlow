import type { ReactNode } from 'react'
import type { NavItem } from '../../types/dashboard'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

interface AppShellProps {
  navItems: NavItem[]
  sidebarCollapsed: boolean
  onToggleSidebar: () => void
  mobileMenuOpen: boolean
  onOpenMobileMenu: () => void
  onCloseMobileMenu: () => void
  title: string
  isDark: boolean
  onToggleTheme: () => void
  onPostRole: () => void
  onSignOut: () => void
  userName?: string
  userRole?: string
  children: ReactNode
}

export function AppShell({
  navItems,
  sidebarCollapsed,
  onToggleSidebar,
  mobileMenuOpen,
  onOpenMobileMenu,
  onCloseMobileMenu,
  title,
  isDark,
  onToggleTheme,
  onPostRole,
  onSignOut,
  userName,
  userRole,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-hidden">
      <Sidebar
        items={navItems}
        collapsed={sidebarCollapsed}
        onToggleCollapse={onToggleSidebar}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={onCloseMobileMenu}
        onSignOut={onSignOut}
        userName={userName}
        userRole={userRole}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          onPostRole={onPostRole}
          onSignOut={onSignOut}
          onOpenMobileMenu={onOpenMobileMenu}
        />
        <main className="flex-1 p-gutter-md sm:p-gutter-lg lg:p-gutter-xl grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg max-w-[1360px] w-full mx-auto items-start">
          {children}
        </main>
      </div>
    </div>
  )
}
