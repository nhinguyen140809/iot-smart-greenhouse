import React, { useEffect, useState, useMemo, useCallback } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card } from '@leafygreen-ui/card'
import Button from '@leafygreen-ui/button'
import { Select, Option } from '@leafygreen-ui/select'
import { CardSkeleton, ParagraphSkeleton } from '@leafygreen-ui/skeleton-loader'
import { palette } from '@leafygreen-ui/palette'
import { EmptyState } from '../../shared/components/ui/EmptyState'
import {
  getLatestTelemetry,
  getTelemetryHistory,
  type TelemetryReading,
  type TelemetryHistory,
} from '../../services'

// Recharts needs JS color values; pull them straight from the LeafyGreen palette.
const AXIS_COLOR = palette.gray.dark1
const GRID_COLOR = palette.gray.light2

const datetimeInputClass =
  'h-10 min-w-[120px] rounded-md border border-edge bg-surface px-3 text-sm text-content focus:border-mongo-green focus:outline-none focus:ring-2 focus:ring-mongo-green/10'

export const Dashboard: React.FC = () => {
  const [readings, setReadings] = useState<TelemetryReading[]>([])
  const [history, setHistory] = useState<TelemetryHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)

  // Filters
  const [userId, _setUserId] = useState<string>('')
  const [start, setStart] = useState<string>(() => {
    const d = new Date()
    d.setDate(d.getDate() - 60)
    return d.toISOString().slice(0, 16) // format for datetime-local
  })
  const [end, setEnd] = useState<string>(() =>
    new Date().toISOString().slice(0, 16)
  )
  const [aggregate, setAggregate] = useState<string>('hour')

  const fetchLatest = useCallback(async (isRefresh = false) => {
    if (isRefresh) setLoading(true)
    try {
      const data = await getLatestTelemetry()
      setReadings(data || [])
    } catch (error) {
      console.error('Failed to fetch latest telemetry', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchHistory = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setHistoryLoading(true)
      try {
        // Fetch all metrics by not passing metric filter
        const data = await getTelemetryHistory({
          user_id: userId ? parseInt(userId) : undefined,
          start: start || undefined,
          end: end || undefined,
          aggregate,
        })
        setHistory(data || [])
      } catch (error) {
        console.error('Failed to fetch history', error)
      } finally {
        setHistoryLoading(false)
      }
    },
    [userId, start, end, aggregate]
  )

  useEffect(() => {
    fetchLatest()
  }, [fetchLatest])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const groupDataByMetric = useCallback(
    (metricName: string) => {
      return history
        .filter((h) => h.metric_name === metricName)
        .map((h) => ({
          time: new Date(h.recorded_at).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          value: Number(h.value).toFixed(1),
          recorded_at: h.recorded_at,
        }))
        .sort(
          (a, b) =>
            new Date(a.recorded_at).getTime() -
            new Date(b.recorded_at).getTime()
        )
    },
    [history]
  )

  const tempData = useMemo(
    () => groupDataByMetric('Temperature'),
    [groupDataByMetric]
  )
  const humidData = useMemo(
    () => groupDataByMetric('Humidity'),
    [groupDataByMetric]
  )
  const lightData = useMemo(
    () => groupDataByMetric('Light'),
    [groupDataByMetric]
  )

  const getMetricInfo = useCallback((metricId: string) => {
    switch (metricId) {
      case '0':
        return {
          label: 'Temperature',
          unit: '°C',
          color: palette.red.base,
          colorClass: 'text-critical',
        }
      case '1':
        return {
          label: 'Humidity',
          unit: '%',
          color: palette.blue.base,
          colorClass: 'text-info',
        }
      case '2':
        return {
          label: 'Light',
          unit: ' lux',
          color: palette.yellow.base,
          colorClass: 'text-warning',
        }
      default:
        return {
          label: 'Metric',
          unit: '',
          color: palette.green.base,
          colorClass: 'text-mongo-green',
        }
    }
  }, [])

  return (
    <>
      <section className="bg-forest-black py-20">
        <div className="page-container">
          <p className="tech-label !bg-mongo-green/10 !text-mongo-green">
            Real-Time Monitoring
          </p>
          <h1 className="mt-2 text-mongo-green">Dashboard</h1>
          <p className="mt-2 max-w-[600px] text-lg text-silver-teal">
            Monitor your agricultural sensor networks with high precision and
            historical depth.
          </p>
        </div>
      </section>

      <section className="bg-surface-2 py-16">
        <div className="page-container">
          {/* KPI grid */}
          <div className="mb-8 grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
            {loading ? (
              [1, 2, 3].map((i) => <CardSkeleton key={i} />)
            ) : readings.length === 0 ? (
              <EmptyState message="No telemetry data available." />
            ) : (
              readings.map((reading, idx) => {
                const info = getMetricInfo(
                  reading.metric_name.toLowerCase().includes('temp')
                    ? '0'
                    : reading.metric_name.toLowerCase().includes('humid')
                      ? '1'
                      : '2'
                )
                return (
                  <Card key={idx}>
                    <div className="mb-4 flex items-center justify-between">
                      <p className="tech-label">{reading.device_code}</p>
                      <div className="pulse-dot h-2.5 w-2.5 rounded-full bg-mongo-green" />
                    </div>
                    <h3 className="text-sm uppercase tracking-[0.05em] text-content-2">
                      {reading.metric_name}
                    </h3>
                    <div className="my-2 flex items-baseline gap-1.5">
                      <span className="text-4xl font-extrabold leading-none tracking-[-0.04em] text-content">
                        {reading.value}
                      </span>
                      <span className="text-xl font-semibold text-content-2">
                        {info.unit}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-edge pt-2">
                      <span className="text-[10px] font-medium text-cool-gray">
                        LIVE DATA
                      </span>
                      <span className="text-[10px] text-cool-gray">
                        {new Date(reading.recorded_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </Card>
                )
              })
            )}
          </div>

          <Card className="mt-8">
            <div className="mb-8 flex flex-col gap-8">
              <div>
                <h2 className="mb-1">Analytics History</h2>
                <p className="text-sm text-content-2">
                  Visualize trends and patterns over time
                </p>
              </div>

              <div className="flex w-full flex-wrap items-end justify-between gap-6">
                <div className="flex flex-wrap gap-6">
                  <div className="flex flex-col gap-1.5">
                    <label
                      id="aggregation-label"
                      className="text-xs font-bold uppercase tracking-[0.05em] text-cool-gray"
                    >
                      Aggregation
                    </label>
                    <Select
                      aria-labelledby="aggregation-label"
                      value={aggregate}
                      onChange={(value) => setAggregate(value)}
                      allowDeselect={false}
                      size="small"
                    >
                      <Option value="none">Raw Data</Option>
                      <Option value="minute">1 Minute</Option>
                      <Option value="hour">1 Hour</Option>
                      <Option value="day">1 Day</Option>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-[0.05em] text-cool-gray">
                      Start Range
                    </label>
                    <input
                      type="datetime-local"
                      className={datetimeInputClass}
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-[0.05em] text-cool-gray">
                      End Range
                    </label>
                    <input
                      type="datetime-local"
                      className={datetimeInputClass}
                      value={end}
                      onChange={(e) => setEnd(e.target.value)}
                    />
                  </div>
                </div>

                <div className="ml-auto flex gap-4">
                  <Button
                    variant="default"
                    className="h-10"
                    onClick={() => {
                      fetchLatest(true)
                      fetchHistory(true)
                    }}
                  >
                    Refresh
                  </Button>

                  <Button
                    variant="primary"
                    className="h-10"
                    onClick={() => {
                      const baseUrl =
                        import.meta.env.VITE_API_URL ||
                        'http://localhost:4000/api/v1'
                      const token = localStorage.getItem('auth_token')
                      const url = `${baseUrl}/export/csv?start=${start}&end=${end}&aggregate=${aggregate}${token ? `&token=${token}` : ''}`
                      window.open(url, '_blank')
                    }}
                  >
                    Export CSV
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-16">
              {[
                { data: tempData, info: getMetricInfo('0') },
                { data: humidData, info: getMetricInfo('1') },
                { data: lightData, info: getMetricInfo('2') },
              ].map((chart, index) => (
                <div
                  key={index}
                  className="border-b border-edge pb-12 last:border-b-0"
                >
                  <h4 className={`mb-4 ${chart.info.colorClass}`}>
                    {chart.info.label} ({chart.info.unit.trim()})
                  </h4>
                  <div className="relative my-4 h-[300px]">
                    {historyLoading ? (
                      <ParagraphSkeleton />
                    ) : chart.data.length === 0 ? (
                      <EmptyState message="No data found." />
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={chart.data}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke={GRID_COLOR}
                          />
                          <XAxis
                            dataKey="time"
                            tick={{ fontSize: 10, fill: AXIS_COLOR }}
                            axisLine={{ stroke: GRID_COLOR }}
                            tickLine={false}
                            minTickGap={30}
                          />
                          <YAxis
                            tick={{ fontSize: 10, fill: AXIS_COLOR }}
                            axisLine={false}
                            tickLine={false}
                            domain={['auto', 'auto']}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: palette.white,
                              border: 'none',
                              borderRadius: 8,
                              boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.08)',
                              fontSize: 12,
                            }}
                            itemStyle={{ fontWeight: 600 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="value"
                            name={`${chart.info.label} (${chart.info.unit.trim()})`}
                            stroke={chart.info.color}
                            strokeWidth={3}
                            dot={false}
                            activeDot={{
                              r: 6,
                              strokeWidth: 0,
                              fill: chart.info.color,
                            }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>
    </>
  )
}
