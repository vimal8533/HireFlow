import { useCallback, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { NAV_ITEMS } from '../../data/dashboardData'
import { useAuth } from '../../hooks/useAuth'
import { Toast } from '../ui/Toast'
import { AppShell } from './AppShell'

const PAGE_TITLES: Record<string, string> = {
  '/admin': 'Talent Command Center',
  '/admin/roles': 'Open Roles',
  '/admin/talent-pool': 'Talent Pool',
  '/admin/interviews': 'Interviews',
}

export function AdminLayout() {
  const { user, isDark, toggleTheme, toastMessage, logout } = useAuth()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const title = PAGE_TITLES[location.pathname] ?? 'Talent Command Center'

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false)
  }, [])

  const handleSignOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <AppShell
        navItems={NAV_ITEMS}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        mobileMenuOpen={mobileMenuOpen}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onCloseMobileMenu={closeMobileMenu}
        title={title}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onPostRole={() => navigate('/admin/roles?new=1')}
        onSignOut={handleSignOut}
        userName={user?.name}
        userRole="Hiring Admin"
      >
        <Outlet />
      </AppShell>

      <Toast message={toastMessage} />
    </>
  )
}
