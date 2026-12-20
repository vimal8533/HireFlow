import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/layout/AdminLayout'
import { CandidateLayout } from './components/layout/CandidateLayout'
import { RecruitmentProvider } from './context/RecruitmentContext'
import { DashboardPage } from './pages/DashboardPage'
import { InterviewsPage } from './pages/InterviewsPage'
import { OpenRolesPage } from './pages/OpenRolesPage'
import { TalentPoolPage } from './pages/TalentPoolPage'
import { ApplyJobPage } from './pages/candidate/ApplyJobPage'
import { ExploreJobsPage } from './pages/candidate/ExploreJobsPage'
import { JobDetailsPage } from './pages/candidate/JobDetailsPage'
import { MyApplicationsPage } from './pages/candidate/MyApplicationsPage'

export function App() {
  return (
    <RecruitmentProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/roles" element={<OpenRolesPage />} />
            <Route path="/talent-pool" element={<TalentPoolPage />} />
            <Route path="/interviews" element={<InterviewsPage />} />
          </Route>

          <Route path="/candidate" element={<CandidateLayout />}>
            <Route index element={<Navigate to="/candidate/jobs" replace />} />
            <Route path="jobs" element={<ExploreJobsPage />} />
            <Route path="jobs/:jobId" element={<JobDetailsPage />} />
            <Route path="jobs/:jobId/apply" element={<ApplyJobPage />} />
            <Route path="applications" element={<MyApplicationsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </RecruitmentProvider>
  )
}

export default App
