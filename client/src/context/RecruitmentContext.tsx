import { useEffect, useRef, useState, type ReactNode } from 'react'
import { INITIAL_APPLICATIONS, INITIAL_JOBS } from '../data/recruitmentData'
import { useTheme } from '../hooks/useTheme'
import type {
  Application,
  ApplicationInput,
  ApplicationStatus,
  Job,
  JobInput,
} from '../types/recruitment'
import { RecruitmentContext } from './recruitmentContextValue'

export function RecruitmentProvider({ children }: { children: ReactNode }) {
  const { isDark, toggleTheme } = useTheme()
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS)
  const [applications, setApplications] = useState<Application[]>(INITIAL_APPLICATIONS)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = (message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
      toastTimerRef.current = null
    }, 2400)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const addJob = (input: JobInput) => {
    const newJob: Job = {
      id: `job-${Date.now()}`,
      title: input.title.trim(),
      department: input.department.trim(),
      location: input.location.trim(),
      stack: input.stack.trim(),
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setJobs((prev) => [newJob, ...prev])
    showToast(`Created role "${newJob.title}"`)
  }

  const updateJob = (id: string, input: JobInput) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === id
          ? {
              ...job,
              title: input.title.trim(),
              department: input.department.trim(),
              location: input.location.trim(),
              stack: input.stack.trim(),
            }
          : job,
      ),
    )
    showToast(`Updated role "${input.title.trim()}"`)
  }

  const toggleJobStatus = (id: string) => {
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id !== id) return job
        const nextStatus = job.status === 'Open' ? 'Closed' : 'Open'
        showToast(`Marked "${job.title}" as ${nextStatus}`)
        return { ...job, status: nextStatus }
      }),
    )
  }

  const deleteJob = (id: string) => {
    const target = jobs.find((job) => job.id === id)
    setJobs((prev) => prev.filter((job) => job.id !== id))
    setApplications((prev) => prev.filter((app) => app.jobId !== id))
    if (target) {
      showToast(`Deleted role "${target.title}"`)
    }
  }

  const addApplication = (input: ApplicationInput) => {
    const job = jobs.find((j) => j.id === input.jobId)
    if (!job || job.status !== 'Open') {
      return { ok: false, error: 'This position is no longer accepting applications.' }
    }

    const normalizedEmail = input.email.trim().toLowerCase()
    const isDuplicate = applications.some(
      (app) => app.jobId === input.jobId && app.email.trim().toLowerCase() === normalizedEmail,
    )
    if (isDuplicate) {
      return { ok: false, error: 'You have already applied to this position with that email.' }
    }

    const newApp: Application = {
      id: `app-${Date.now()}`,
      jobId: input.jobId,
      candidateName: input.candidateName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      experienceYears: input.experienceYears,
      summary: input.summary.trim(),
      resumeFileName: input.resumeFileName,
      status: 'Applied',
      appliedAt: new Date().toISOString().slice(0, 10),
    }
    setApplications((prev) => [newApp, ...prev])
    showToast(`Application submitted for "${job.title}" (demo mode)`)
    return { ok: true }
  }

  const updateApplicationStatus = (id: string, status: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app)),
    )
    const target = applications.find((app) => app.id === id)
    if (target) {
      showToast(`Updated ${target.candidateName} to ${status}`)
    }
  }

  return (
    <RecruitmentContext.Provider
      value={{
        jobs,
        applications,
        toastMessage,
        isDark,
        toggleTheme,
        showToast,
        addJob,
        updateJob,
        toggleJobStatus,
        deleteJob,
        addApplication,
        updateApplicationStatus,
      }}
    >
      {children}
    </RecruitmentContext.Provider>
  )
}
