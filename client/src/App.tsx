import { useEffect, useRef, useState } from 'react'
import { MetricCard } from './components/dashboard/MetricCard'
import { PipelineMomentumChart } from './components/dashboard/PipelineMomentumChart'
import { PriorityReviewQueue } from './components/dashboard/PriorityReviewQueue'
import { RequisitionsSection } from './components/dashboard/RequisitionsSection'
import { AppShell } from './components/layout/AppShell'
import { Toast } from './components/ui/Toast'
import {
  ACTIVE_REQUISITIONS,
  DASHBOARD_METRICS,
  NAV_ITEMS,
  PIPELINE_DAYS,
  PRIORITY_CANDIDATES,
} from './data/dashboardData'
import { useTheme } from './hooks/useTheme'

export function App() {
  const { isDark, toggleTheme } = useTheme()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [filterQuery, setFilterQuery] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = (message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
      toastTimerRef.current = null
    }, 2200)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  return (
    <>
      <AppShell
        navItems={NAV_ITEMS}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        title="Talent Command Center"
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onPostRole={() => showToast('Demo: New role composer ready')}
      >
        <div className="xl:col-span-8 flex flex-col gap-gutter-lg">
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            {DASHBOARD_METRICS.map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
          </section>

          <PipelineMomentumChart days={PIPELINE_DAYS} />

          <RequisitionsSection
            requisitions={ACTIVE_REQUISITIONS}
            filterQuery={filterQuery}
            onFilterChange={setFilterQuery}
          />
        </div>

        <PriorityReviewQueue candidates={PRIORITY_CANDIDATES} onAction={showToast} />
      </AppShell>

      <Toast message={toastMessage} />
    </>
  )
}

export default App
