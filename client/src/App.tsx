import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/layout/AdminLayout'
import { RecruitmentProvider } from './context/RecruitmentContext'
import { DashboardPage } from './pages/DashboardPage'
import { InterviewsPage } from './pages/InterviewsPage'
import { OpenRolesPage } from './pages/OpenRolesPage'
import { TalentPoolPage } from './pages/TalentPoolPage'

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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </RecruitmentProvider>
  )
}

export default App
