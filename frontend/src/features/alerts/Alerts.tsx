import React, { useEffect, useState, useCallback } from 'react'
import { CheckCircle, Clock, RefreshCw } from 'lucide-react'
import { Card } from '@leafygreen-ui/card'
import Button from '@leafygreen-ui/button'
import { Badge } from '@leafygreen-ui/badge'
import { CardSkeleton } from '@leafygreen-ui/skeleton-loader'
import { EmptyState } from '../../shared/components/ui/EmptyState'
import {
  getAlerts,
  resolveAlert,
  type Alert,
  type AlertSummary,
} from '../../services'

const SEVERITY_BADGE = {
  critical: 'red',
  warning: 'yellow',
  info: 'blue',
} as const

const SEVERITY_BORDER = {
  critical: 'border-l-critical',
  warning: 'border-l-warning',
  info: 'border-l-info',
} as const

export const Alerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [summary, setSummary] = useState<AlertSummary | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchAlerts = useCallback(async (isRefresh = false) => {
    if (isRefresh) setLoading(true)
    try {
      const result = await getAlerts('open')
      setAlerts(result.data || [])
      setSummary(result.summary || null)
    } catch (error) {
      console.error('Failed to fetch alerts', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  const handleResolve = async (id: number) => {
    try {
      await resolveAlert(id)
      fetchAlerts() // Refresh the list
    } catch (error) {
      console.error('Failed to resolve alert', error)
    }
  }

  return (
    <section className="min-h-[80vh] bg-surface-2 py-16">
      <div className="page-container">
        <div className="mb-8 flex items-center justify-between border-b-2 border-surface-2 pb-4">
          <div>
            <h2 className="mb-1">System Notifications</h2>
            <p className="text-sm text-content-2">
              Real-time anomalies detected by the SmartAgri monitoring network
            </p>
          </div>
          <div className="flex items-center gap-4">
            {summary && (
              <Badge variant="green">{summary.open_count} ACTIVE</Badge>
            )}
            <Button
              variant="default"
              onClick={() => fetchAlerts(true)}
              size="small"
              leftGlyph={<RefreshCw size={14} />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col gap-6">
            {[1, 2, 3].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <EmptyState
            icon={
              <CheckCircle size={32} className="text-mongo-green opacity-60" />
            }
            message="All systems nominal — no active alerts detected at this time. Great job!"
          />
        ) : (
          <div className="flex flex-col gap-6">
            {alerts.map((alert) => (
              <Card
                key={alert.id}
                className={`border-l-[6px] transition hover:translate-x-1 ${
                  SEVERITY_BORDER[
                    alert.severity as keyof typeof SEVERITY_BORDER
                  ] ?? 'border-l-cool-gray'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-2">
                      <Badge
                        variant={
                          SEVERITY_BADGE[
                            alert.severity as keyof typeof SEVERITY_BADGE
                          ] ?? 'lightgray'
                        }
                      >
                        {alert.severity}
                      </Badge>
                    </div>
                    <h3 className="mb-1 text-lg">
                      {alert.metric_name} Anomaly Detected
                    </h3>
                    <p className="text-[0.9375rem] text-content">
                      {alert.message}
                    </p>
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-cool-gray">
                      <Clock size={12} />
                      {new Date(alert.created_at).toLocaleString([], {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => handleResolve(alert.id)}
                  >
                    Acknowledge
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
