import { ThemeToggle } from '../ui/ThemeToggle'

interface HeaderProps {
  title: string
  isDark: boolean
  onToggleTheme: () => void
  onPostRole: () => void
  onSignOut: () => void
  onOpenMobileMenu: () => void
}

export function Header({
  title,
  isDark,
  onToggleTheme,
  onPostRole,
  onSignOut,
  onOpenMobileMenu,
}: HeaderProps) {
  return (
    <header className="min-h-14 py-2 px-gutter-md sm:px-gutter-lg lg:px-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface flex items-center justify-between gap-gutter-sm sm:gap-gutter-md">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container shrink-0"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
            menu
          </span>
        </button>
        <h1 className="font-headline text-title-md sm:text-headline-md leading-tight break-words">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={onSignOut}
          className="hidden sm:inline-flex px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm whitespace-nowrap shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
        >
          Sign Out
        </button>
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        <button
          type="button"
          onClick={onPostRole}
          className="px-2.5 sm:px-3.5 py-1.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-sm sm:text-label-lg font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-opacity duration-state-change ease-state-change hover:opacity-90"
        >
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '16px' }}>
            add
          </span>
          <span>Post Role</span>
        </button>
      </div>
    </header>
  )
}
