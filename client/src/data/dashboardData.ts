import type { NavItem } from '../types/dashboard'

export const NAV_ITEMS: NavItem[] = [
  { id: 'command-center', label: 'Command Center', icon: 'dashboard', href: '/admin' },
  { id: 'open-roles', label: 'Open Roles', icon: 'work', href: '/admin/roles' },
  { id: 'talent-pool', label: 'Talent Pool', icon: 'person_check', href: '/admin/talent-pool' },
  { id: 'interviews', label: 'Interviews', icon: 'calendar_month', href: '/admin/interviews' },
]

export const PIPELINE_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
