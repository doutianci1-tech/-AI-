import { useState, useEffect } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { AlertCard } from '@/components/parent/AlertCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { useAppState } from '@/hooks/AppStateProvider'
import type { AlertLevel } from '@/types'

export function AlertsPage() {
  const {
    alertsByLevel,
    unresolvedAlerts,
    doResolveAlert,
    checkAlerts,
  } = useAppState()

  const [filterLevel, setFilterLevel] = useState<AlertLevel | 'all'>('all')

  // Run alert checks on mount
  useEffect(() => {
    checkAlerts()
  }, [checkAlerts])

  const allAlerts = alertsByLevel
  const filtered =
    filterLevel === 'all'
      ? allAlerts
      : allAlerts.filter((a) => a.level === filterLevel)

  const highCount = unresolvedAlerts.filter((a) => a.level === 'high').length
  const midCount = unresolvedAlerts.filter((a) => a.level === 'mid').length
  const lowCount = unresolvedAlerts.filter((a) => a.level === 'low').length

  const levelTabs: { key: AlertLevel | 'all'; label: string; count?: number }[] = [
    { key: 'all', label: '全部', count: unresolvedAlerts.length },
    { key: 'high', label: '🔴 高危', count: highCount },
    { key: 'mid', label: '🟡 中危', count: midCount },
    { key: 'low', label: '🟢 提醒', count: lowCount },
  ]

  return (
    <PageContainer title="🔔 提醒中心">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-text-primary">提醒中心</h1>
        {unresolvedAlerts.length > 0 && (
          <span className="bg-alert-500 text-white text-xs px-2.5 py-1 rounded-full font-semibold">
            {unresolvedAlerts.length} 条未读
          </span>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {levelTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterLevel(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              filterLevel === tab.key
                ? 'bg-brand-100 text-brand-700'
                : 'bg-surface-1 text-text-secondary hover:bg-surface-2'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="ml-1 opacity-60">({tab.count})</span>
            )}
          </button>
        ))}
      </div>

      {/* Alert list */}
      {filtered.length === 0 ? (
        <EmptyState
          illustration="✅"
          title="没有提醒"
          description={
            unresolvedAlerts.length === 0
              ? '一切正常！没有需要关注的提醒。系统会持续监测并在有需要时通知你。'
              : '当前筛选条件下没有提醒。'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => (
            <AlertCard
              key={alert.id}
              level={alert.level}
              title={alert.title}
              message={alert.message}
              actionTaken={alert.actionTaken}
              createdAt={alert.createdAt}
              resolved={alert.resolved}
              onResolve={alert.resolved ? undefined : () => doResolveAlert(alert.id)}
            />
          ))}
        </div>
      )}
    </PageContainer>
  )
}
