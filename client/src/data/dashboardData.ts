import type {
  CandidateReview,
  DashboardMetric,
  NavItem,
  Requisition,
} from '../types/dashboard'

export const NAV_ITEMS: NavItem[] = [
  { id: 'command-center', label: 'Command Center', icon: 'dashboard', href: '/admin', active: true },
  { id: 'open-roles', label: 'Open Roles', icon: 'work', href: '/admin/roles' },
  { id: 'talent-pool', label: 'Talent Pool', icon: 'person_check', href: '/admin/talent-pool' },
  { id: 'interviews', label: 'Interviews', icon: 'calendar_month', href: '/admin/interviews' },
]

export const DASHBOARD_METRICS: DashboardMetric[] = [
  {
    id: 'active-candidates',
    label: 'Active Candidates',
    value: '248',
    meta: '+18.4%',
    tone: 'primary',
  },
  {
    id: 'awaiting-review',
    label: 'Awaiting Review',
    value: '9',
    meta: 'Priority',
    tone: 'tertiary',
  },
  {
    id: 'offer-acceptance',
    label: 'Offer Acceptance',
    value: '88.4%',
    meta: '18d avg',
    tone: 'primary',
  },
]

export const ACTIVE_REQUISITIONS: Requisition[] = [
  {
    id: 'senior-full-stack',
    title: 'Senior Full Stack Engineer',
    locationAndStack: 'Remote · TypeScript / Go',
    applicants: 68,
    progressPercent: 78,
    stageSummary: '4 in Final Technical',
    tone: 'primary',
  },
  {
    id: 'staff-frontend',
    title: 'Staff Frontend Architect',
    locationAndStack: 'San Francisco · React / Systems',
    applicants: 42,
    progressPercent: 92,
    stageSummary: '1 Offer Extended',
    tone: 'tertiary',
  },
]

export const PRIORITY_CANDIDATES: CandidateReview[] = [
  {
    id: 'elena-vance',
    name: 'Elena Vance',
    roleSummary: 'Senior Full Stack · 94% match',
    stageLabel: 'Technical',
    tone: 'primary',
    primaryAction: { label: 'Shortlist', message: 'Demo: Shortlisted Elena Vance' },
    secondaryAction: { label: 'Resume', message: 'Demo: Opened Elena Vance resume' },
  },
  {
    id: 'marcus-chen',
    name: 'Marcus Chen',
    roleSummary: 'Staff Frontend · 91% match',
    stageLabel: 'Offer',
    tone: 'primary',
    primaryAction: { label: 'Confirm Offer', message: 'Demo: Confirmed offer for Marcus Chen' },
    secondaryAction: { label: 'Profile', message: 'Demo: Opened Marcus Chen profile' },
  },
  {
    id: 'priya-nair',
    name: 'Priya Nair',
    roleSummary: 'Platform Infra · 88% match',
    stageLabel: 'Review',
    tone: 'tertiary',
    primaryAction: { label: 'Advance', message: 'Demo: Advanced Priya Nair' },
    secondaryAction: { label: 'Code', message: 'Demo: Opened Priya Nair assessment' },
  },
]

export const PIPELINE_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
