import { Link, NavLink, Outlet } from 'react-router-dom'
import { useRecruitment } from '../../hooks/useRecruitment'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Toast } from '../ui/Toast'

export function CandidateLayout() {
  const { isDark, toggleTheme, toastMessage } = useRecruitment()

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header className="h-14 px-gutter-lg lg:px-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-lg min-w-0">
          <Link to="/candidate/jobs" className="flex items-center gap-gutter-sm shrink-0">
            <svg width="24" height="24" viewBox="0 0 26 26" fill="none" aria-hidden="true">
              <rect
                width="26"
                height="26"
                rx="6"
                className="fill-light-primary-container dark:fill-dark-primary-container"
              />
              <path
                d="M7 8V18M19 8V18M7 13H19"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="19" cy="13" r="2.5" fill="#FFB59A" />
            </svg>
            <span className="font-headline text-title-md tracking-tight">HireFlow</span>
          </Link>

          <nav className="flex items-center gap-gutter-xs" aria-label="Candidate navigation">
            <NavLink
              to="/candidate/jobs"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                }`
              }
            >
              Explore Jobs
            </NavLink>
            <NavLink
              to="/candidate/applications"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                }`
              }
            >
              My Applications
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <Link
            to="/admin"
            className="hidden sm:inline-flex px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            Admin Demo
          </Link>
          <Link
            to="/login"
            className="hidden sm:inline-flex px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            Exit Demo
          </Link>
          <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1040px] mx-auto p-gutter-lg lg:p-gutter-xl">
        <Outlet />
      </main>

      <Toast message={toastMessage} />
    </div>
  )
}
