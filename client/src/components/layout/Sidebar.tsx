import { NavLink } from 'react-router-dom'
import type { NavItem } from '../../types/dashboard'

interface SidebarProps {
  items: NavItem[]
  collapsed: boolean
  onToggleCollapse: () => void
}

export function Sidebar({ items, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={`w-full ${
        collapsed ? 'lg:w-[64px]' : 'lg:w-[228px]'
      } shrink-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between transition-[width] duration-state-change ease-state-change`}
    >
      <div className="p-gutter-md flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between px-gutter-xs pt-gutter-xs">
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
            {!collapsed && (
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

        <nav className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto" aria-label="HireFlow navigation">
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

      <div className="hidden lg:flex p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant items-center gap-gutter-sm">
        <div className="w-8 h-8 rounded bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container flex items-center justify-center font-mono text-label-sm shrink-0">
          SK
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-body-sm font-medium truncate">Sarah Kim</p>
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              Hiring Admin
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}
