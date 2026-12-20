import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useRecruitment } from '../../hooks/useRecruitment'
import { NAV_ITEMS } from '../../data/dashboardData'
import { Toast } from '../ui/Toast'
import { AppShell } from './AppShell'

const PAGE_TITLES: Record<string, string> = {
  '/': 'Talent Command Center',
  '/roles': 'Open Roles',
  '/talent-pool': 'Talent Pool',
  '/interviews': 'Interviews',
}

export function AdminLayout() {
  const { isDark, toggleTheme, toastMessage } = useRecruitment()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const title = PAGE_TITLES[location.pathname] ?? 'Talent Command Center'

  return (
    <>
      <AppShell
        navItems={NAV_ITEMS}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        title={title}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onPostRole={() => navigate('/roles?new=1')}
      >
        <Outlet />
      </AppShell>

      <Toast message={toastMessage} />
    </>
  )
}
