import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AppStateProvider } from '@/hooks/AppStateProvider'
import { AppShell } from '@/components/layout/AppShell'
import { ParentLayout } from '@/components/layout/ParentLayout'
import { SplashPage } from '@/pages/child/SplashPage'
import { HomePage } from '@/pages/child/HomePage'
import { ChatPage } from '@/pages/child/ChatPage'
import { ErrorCardsPage } from '@/pages/child/ErrorCardsPage'
import { CardDetailPage } from '@/pages/child/CardDetailPage'
import { RewardsPage } from '@/pages/child/RewardsPage'
import { TopicMapPage } from '@/pages/child/TopicMapPage'
import { SettingsPage } from '@/pages/child/SettingsPage'
import { ParentLoginPage } from '@/pages/parent/ParentLoginPage'
import { DailyBriefPage } from '@/pages/parent/DailyBriefPage'
import { WeeklyReportPage } from '@/pages/parent/WeeklyReportPage'
import { AlertsPage } from '@/pages/parent/AlertsPage'

/** Simple route guard: checks if parent is authenticated */
function ProtectedParentRoute() {
  const authed = sessionStorage.getItem('parent_authed') === 'true'
  if (!authed) return <Navigate to="/parent" replace />
  return <Outlet />
}

export default function App() {
  return (
    <AppStateProvider>
      <Routes>
        {/* Splash — no chrome */}
        <Route path="/" element={<SplashPage />} />

        {/* Child side — wrapped in AppShell */}
        <Route element={<AppShell />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/cards" element={<ErrorCardsPage />} />
          <Route path="/cards/:cardId" element={<CardDetailPage />} />
          <Route path="/topic-map" element={<TopicMapPage />} />
          <Route path="/rewards" element={<RewardsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Parent login — standalone */}
        <Route path="/parent" element={<ParentLoginPage />} />

        {/* Parent side — with navigation tab bar + auth guard */}
        <Route element={<ProtectedParentRoute />}>
          <Route element={<ParentLayout />}>
            <Route path="/parent/brief" element={<DailyBriefPage />} />
            <Route path="/parent/report" element={<WeeklyReportPage />} />
            <Route path="/parent/alerts" element={<AlertsPage />} />
          </Route>
        </Route>
      </Routes>
    </AppStateProvider>
  )
}
