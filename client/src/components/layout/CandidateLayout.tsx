import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Toast } from '../ui/Toast'

export function CandidateLayout() {
  const { user, isDark, toggleTheme, toastMessage, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const handleSignOut = () => {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface overflow-x-hidden">
      <header className="h-14 px-gutter-md sm:px-gutter-lg lg:px-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-between gap-gutter-md">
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

          <nav className="hidden md:flex items-center gap-gutter-xs" aria-label="Candidate navigation">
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

        <div className="flex items-center gap-gutter-sm shrink-0">
          {user && (
            <span className="hidden lg:inline text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate max-w-[160px]">
              {user.name}
            </span>
          )}
          <div className="hidden md:flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
            >
              Sign Out
            </button>
            <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="md:hidden p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          className="md:hidden border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-md flex flex-col gap-gutter-sm"
          role="navigation"
          aria-label="Mobile candidate navigation"
        >
          <NavLink
            to="/candidate/jobs"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `px-3 py-2 rounded text-label-lg whitespace-nowrap ${
                isActive
                  ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`
            }
          >
            Explore Jobs
          </NavLink>
          <NavLink
            to="/candidate/applications"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `px-3 py-2 rounded text-label-lg whitespace-nowrap ${
                isActive
                  ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`
            }
          >
            My Applications
          </NavLink>

          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
            <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {user?.name}
            </span>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm whitespace-nowrap"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 w-full max-w-[1040px] mx-auto p-gutter-md sm:p-gutter-lg lg:p-gutter-xl">
        <Outlet />
      </main>

      <Toast message={toastMessage} />
    </div>
  )
}
