import { Routes, Route } from 'react-router-dom'
import { AppStateProvider } from '@/hooks/AppStateProvider'
import { AppShell } from '@/components/layout/AppShell'
import { SplashPage } from '@/pages/child/SplashPage'
import { HomePage } from '@/pages/child/HomePage'
import { ChatPage } from '@/pages/child/ChatPage'
import { ErrorCardsPage } from '@/pages/child/ErrorCardsPage'
import { CardDetailPage } from '@/pages/child/CardDetailPage'
import { RewardsPage } from '@/pages/child/RewardsPage'
import { SettingsPage } from '@/pages/child/SettingsPage'
import { ParentLoginPage } from '@/pages/parent/ParentLoginPage'
import { DailyBriefPage } from '@/pages/parent/DailyBriefPage'
import { WeeklyReportPage } from '@/pages/parent/WeeklyReportPage'

export default function App() {
  return (
    <AppStateProvider>
      <Routes>
        {/* 启动页 — 无 chrome */}
        <Route path="/" element={<SplashPage />} />

        {/* 孩子端 — 包裹在 AppShell 内 */}
        <Route element={<AppShell />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/cards" element={<ErrorCardsPage />} />
          <Route path="/cards/:cardId" element={<CardDetailPage />} />
          <Route path="/rewards" element={<RewardsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* 家长端 — 独立布局 */}
        <Route path="/parent" element={<ParentLoginPage />} />
        <Route path="/parent/brief" element={<DailyBriefPage />} />
        <Route path="/parent/report" element={<WeeklyReportPage />} />
      </Routes>
    </AppStateProvider>
  )
}
