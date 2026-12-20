import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/layout/AdminLayout'
import { AuthLayout } from './components/layout/AuthLayout'
import { CandidateLayout } from './components/layout/CandidateLayout'
import { PageLoader } from './components/ui/PageLoader'
import { RecruitmentProvider } from './context/RecruitmentContext'
import { LoginPage } from './pages/auth/LoginPage'

const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
)
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const OpenRolesPage = lazy(() =>
  import('./pages/OpenRolesPage').then((m) => ({ default: m.OpenRolesPage })),
)
const TalentPoolPage = lazy(() =>
  import('./pages/TalentPoolPage').then((m) => ({ default: m.TalentPoolPage })),
)
const InterviewsPage = lazy(() =>
  import('./pages/InterviewsPage').then((m) => ({ default: m.InterviewsPage })),
)
const ExploreJobsPage = lazy(() =>
  import('./pages/candidate/ExploreJobsPage').then((m) => ({ default: m.ExploreJobsPage })),
)
const JobDetailsPage = lazy(() =>
  import('./pages/candidate/JobDetailsPage').then((m) => ({ default: m.JobDetailsPage })),
)
const ApplyJobPage = lazy(() =>
  import('./pages/candidate/ApplyJobPage').then((m) => ({ default: m.ApplyJobPage })),
)
const MyApplicationsPage = lazy(() =>
  import('./pages/candidate/MyApplicationsPage').then((m) => ({ default: m.MyApplicationsPage })),
)

export function App() {
  return (
    <RecruitmentProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="roles" element={<OpenRolesPage />} />
              <Route path="talent-pool" element={<TalentPoolPage />} />
              <Route path="interviews" element={<InterviewsPage />} />
            </Route>

            <Route path="/roles" element={<Navigate to="/admin/roles" replace />} />
            <Route path="/talent-pool" element={<Navigate to="/admin/talent-pool" replace />} />
            <Route path="/interviews" element={<Navigate to="/admin/interviews" replace />} />

            <Route path="/candidate" element={<CandidateLayout />}>
              <Route index element={<Navigate to="/candidate/jobs" replace />} />
              <Route path="jobs" element={<ExploreJobsPage />} />
              <Route path="jobs/:jobId" element={<JobDetailsPage />} />
              <Route path="jobs/:jobId/apply" element={<ApplyJobPage />} />
              <Route path="applications" element={<MyApplicationsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </RecruitmentProvider>
  )
}

export default App
