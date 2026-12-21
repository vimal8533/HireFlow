import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import type { NavItem } from '../../types/dashboard'

interface SidebarProps {
  items: NavItem[]
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  onSignOut: () => void
  userName?: string
  userRole?: string
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase()
}

export function Sidebar({
  items,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onSignOut,
  userName = 'Admin User',
  userRole = 'Hiring Admin',
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobile()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen, onCloseMobile])

  const renderBrand = (showLabel: boolean) => (
    <div className="flex items-center gap-gutter-sm">
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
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
      {showLabel && (
        <div>
          <span className="font-headline text-title-md tracking-tight block leading-none">
            HireFlow
          </span>
          <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary">
            SYNOVO
          </span>
        </div>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:flex ${
          collapsed ? 'w-[64px]' : 'w-[228px]'
        } shrink-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant flex-col justify-between transition-[width] duration-state-change ease-state-change`}
      >
        <div className="p-gutter-md flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between px-gutter-xs pt-gutter-xs">
            {renderBrand(!collapsed)}
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              className="p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>
                {collapsed ? 'left_panel_open' : 'left_panel_close'}
              </span>
            </button>
          </div>

          <nav className="flex flex-col gap-gutter-xs" aria-label="HireFlow navigation">
            {items.map((item) => (
              <NavLink
                key={item.id}
                to={item.href}
                end={item.href === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-gutter-sm px-gutter-sm py-2 rounded font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change ${
                    isActive
                      ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                  }`
                }
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  {item.icon}
                </span>
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm">
          <div className="w-8 h-8 rounded bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container flex items-center justify-center font-mono text-label-sm shrink-0">
            {getInitials(userName)}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-body-sm font-medium truncate">{userName}</p>
              <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {userRole}
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[264px] max-w-[85vw] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between h-full">
            <div className="p-gutter-md flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between">
                {renderBrand(true)}
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                    close
                  </span>
                </button>
              </div>

              <nav className="flex flex-col gap-gutter-xs" aria-label="Mobile navigation">
                {items.map((item) => (
                  <NavLink
                    key={item.id}
                    to={item.href}
                    end={item.href === '/admin'}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change ${
                        isActive
                          ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                      }`
                    }
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-8 h-8 rounded bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container flex items-center justify-center font-mono text-label-sm shrink-0">
                  {getInitials(userName)}
                </div>
                <div className="min-w-0">
                  <p className="text-body-sm font-medium truncate">{userName}</p>
                  <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {userRole}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onCloseMobile()
                  onSignOut()
                }}
                className="w-full py-2 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
