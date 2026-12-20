import { Link, Outlet } from 'react-router-dom'
import { useRecruitment } from '../../hooks/useRecruitment'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Toast } from '../ui/Toast'

export function AuthLayout() {
  const { isDark, toggleTheme, toastMessage } = useRecruitment()

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header className="h-14 px-gutter-lg lg:px-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
        <Link to="/login" className="flex items-center gap-gutter-sm">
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
          <div>
            <span className="font-headline text-title-md tracking-tight block leading-none">
              HireFlow
            </span>
            <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary">
              SYNOVO
            </span>
          </div>
        </Link>

        <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
      </header>

      <main className="flex-1 flex items-center justify-center p-gutter-lg">
        <div className="w-full max-w-[420px]">
          <Outlet />
        </div>
      </main>

      <Toast message={toastMessage} />
    </div>
  )
}
