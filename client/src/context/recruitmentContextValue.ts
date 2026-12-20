import { createContext } from 'react'
import type {
  Application,
  ApplicationInput,
  ApplicationStatus,
  Job,
  JobInput,
} from '../types/recruitment'

export interface RecruitmentContextValue {
  jobs: Job[]
  applications: Application[]
  toastMessage: string | null
  isDark: boolean
  toggleTheme: () => void
  showToast: (message: string) => void
  addJob: (input: JobInput) => void
  updateJob: (id: string, input: JobInput) => void
  toggleJobStatus: (id: string) => void
  deleteJob: (id: string) => void
  addApplication: (input: ApplicationInput) => { ok: boolean; error?: string }
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void
}

export const RecruitmentContext = createContext<RecruitmentContextValue | null>(null)
