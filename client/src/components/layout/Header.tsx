import { Link } from 'react-router-dom'
import { ThemeToggle } from '../ui/ThemeToggle'

interface HeaderProps {
  title: string
  isDark: boolean
  onToggleTheme: () => void
  onPostRole: () => void
}

export function Header({ title, isDark, onToggleTheme, onPostRole }: HeaderProps) {
  return (
    <header className="h-14 px-gutter-lg lg:px-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-md min-w-0">
        <h1 className="font-headline text-headline-md truncate">{title}</h1>
        <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Demo data
        </span>
      </div>

      <div className="flex items-center gap-gutter-sm">
        <Link
          to="/candidate/jobs"
          className="hidden md:inline-flex px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
        >
          Candidate Demo
        </Link>
        <Link
          to="/login"
          className="hidden sm:inline-flex px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
        >
          Exit Demo
        </Link>
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        <button
          type="button"
          onClick={onPostRole}
          className="px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-medium flex items-center gap-1.5 transition-opacity duration-state-change ease-state-change hover:opacity-90"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
            add
          </span>
          <span>Post Role</span>
        </button>
      </div>
    </header>
  )
}
