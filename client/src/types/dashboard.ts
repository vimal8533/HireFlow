export type AccentTone = 'primary' | 'tertiary'

export interface NavItem {
  id: string
  label: string
  icon: string
  href: string
  active?: boolean
}

export interface DashboardMetric {
  id: string
  label: string
  value: string
  meta: string
  tone: AccentTone
}

export interface Requisition {
  id: string
  title: string
  locationAndStack: string
  applicants: number
  progressPercent: number
  stageSummary: string
  tone: AccentTone
}

export interface CandidateReview {
  id: string
  name: string
  roleSummary: string
  stageLabel: string
  tone: AccentTone
  primaryAction: {
    label: string
    message: string
  }
  secondaryAction: {
    label: string
    message: string
  }
}
