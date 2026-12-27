// All routes of the app.
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import RequireHousehold from './components/RequireHousehold'
import ProfileProvider from './components/profile/ProfileProvider'
import WelcomePage from './pages/WelcomePage'
import CreatePage from './pages/CreatePage'
import JoinPage from './pages/JoinPage'
import SharePage from './pages/SharePage'
import ThisWeekPage from './pages/ThisWeekPage'
import RotationPage from './pages/RotationPage'
import StatsPage from './pages/StatsPage'
import MyWgPage from './pages/MyWgPage'
import PrivacyPage from './pages/PrivacyPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Onboarding pages (no tab navigation) */}
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/join/:code" element={<JoinPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route
          path="/share"
          element={
            <RequireHousehold>
              <SharePage />
            </RequireHousehold>
          }
        />

        {/* Main app: needs a householdId, uses the layout with tabs */}
        <Route
          element={
            <RequireHousehold>
              <ProfileProvider>
                <AppLayout />
              </ProfileProvider>
            </RequireHousehold>
          }
        >
          <Route path="/" element={<ThisWeekPage />} />
          <Route path="/rotation" element={<RotationPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/my-wg" element={<MyWgPage />} />
        </Route>

        {/* Unknown URL: go home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
