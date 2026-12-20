import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/layout/AdminLayout'
import { AuthLayout } from './components/layout/AuthLayout'
import { CandidateLayout } from './components/layout/CandidateLayout'
import { RecruitmentProvider } from './context/RecruitmentContext'
import { DashboardPage } from './pages/DashboardPage'
import { InterviewsPage } from './pages/InterviewsPage'
import { OpenRolesPage } from './pages/OpenRolesPage'
import { TalentPoolPage } from './pages/TalentPoolPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ApplyJobPage } from './pages/candidate/ApplyJobPage'
import { ExploreJobsPage } from './pages/candidate/ExploreJobsPage'
import { JobDetailsPage } from './pages/candidate/JobDetailsPage'
import { MyApplicationsPage } from './pages/candidate/MyApplicationsPage'

export function App() {
  return (
    <RecruitmentProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </RecruitmentProvider>
  )
}

export default App
