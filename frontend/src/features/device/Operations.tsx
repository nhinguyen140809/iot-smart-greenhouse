import React, { useEffect, useState, useCallback } from 'react'
import { Card } from '@leafygreen-ui/card'
import Button from '@leafygreen-ui/button'
import { Badge } from '@leafygreen-ui/badge'
import TextInput from '@leafygreen-ui/text-input'
import { CardSkeleton, ParagraphSkeleton } from '@leafygreen-ui/skeleton-loader'
import {
  Table,
  TableHead,
  HeaderRow,
  HeaderCell,
  TableBody,
  Row,
  Cell,
} from '@leafygreen-ui/table'
import { EmptyState } from '../../shared/components/ui/EmptyState'
import {
  getActuators,
  toggleActuator,
  getActuatorLogs,
  type Actuator,
  type ActuatorLog,
  getConfigurations,
  updateConfiguration,
  type Configuration,
} from '../../services'

const METRIC_LABELS: Record<number, string> = {
  0: 'Temperature',
  1: 'Humidity',
  2: 'Light Intensity',
}

export const Operations: React.FC = () => {
  const [actuators, setActuators] = useState<Actuator[]>([])
  const [configs, setConfigs] = useState<Configuration[]>([])
  const [logs, setLogs] = useState<ActuatorLog[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingConfig, setUpdatingConfig] = useState<number | null>(null)
  const [manualDurations, setManualDurations] = useState<
    Record<string, number>
  >({})

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setLoading(true)
    try {
      const [actuatorData, configData, logData] = await Promise.all([
        getActuators(),
        getConfigurations(),
        getActuatorLogs(),
      ])
      setActuators(actuatorData || [])
      setConfigs(configData || [])
      setLogs(logData || [])

      // Initialize manual durations if not set
      const durations: Record<string, number> = {}
      actuatorData.forEach((a) => {
        durations[a.device_code] = 10 // Default 10 mins
      })
      setManualDurations((prev) => ({ ...durations, ...prev }))
    } catch (error) {
      console.error('Failed to fetch operations data', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleToggle = async (id: string, action: 'ON' | 'OFF') => {
    try {
      const duration = manualDurations[id] || 10
      await toggleActuator(id, action, duration)
      await fetchData() // Refresh everything
    } catch (error) {
      console.error(`Failed to toggle actuator ${id}`, error)
      alert('Failed to send command to actuator.')
    }
  }

  const handleResumeAuto = async (id: string) => {
    try {
      const actuator = actuators.find((a) => a.device_code === id)
      // To set to AUTO, we send a toggle request with NO duration
      await toggleActuator(id, actuator?.status || 'OFF', undefined)
      await fetchData()
    } catch (error) {
      console.error(`Failed to resume auto for ${id}`, error)
    }
  }

  const handleDurationChange = (id: string, val: string) => {
    const num = parseInt(val) || 0
    setManualDurations((prev) => ({ ...prev, [id]: num }))
  }

  const handleConfigChange = (
    id: number,
    field: keyof Configuration,
    value: string
  ) => {
    setConfigs((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, [field]: parseFloat(value) || 0 } : c
      )
    )
  }

  const handleSaveConfig = async (config: Configuration) => {
    setUpdatingConfig(config.id)
    try {
      await updateConfiguration(config)
      alert('Configuration updated successfully.')
      await fetchData()
    } catch (error) {
      console.error('Failed to update configuration', error)
      alert('Failed to update configuration.')
    } finally {
      setUpdatingConfig(null)
    }
  }

  return (
    <>
      <section className="bg-forest-black py-20">
        <div className="page-container">
          <p className="tech-label !bg-mongo-green/10 !text-mongo-green">
            System Control
          </p>
          <h1 className="mt-2 text-mongo-green">Device Operations</h1>
          <p className="mt-2 max-w-[600px] text-lg leading-snug text-silver-teal">
            Fine-tune your ecosystem by setting intelligent thresholds and
            managing hardware overrides.
          </p>
        </div>
      </section>

      <section className="bg-surface-2 pb-20 pt-16">
        <div className="page-container">
          {/* Threshold Configurations */}
          <div className="mb-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b-2 border-surface-2 pb-4">
              <div>
                <h2 className="mb-1">Threshold Configurations</h2>
                <p className="text-sm text-content-2">
                  Define optimal ranges for automated system responses
                </p>
              </div>
              <Button
                variant="default"
                onClick={() => fetchData(true)}
                size="small"
              >
                Refresh Data
              </Button>
            </div>

            {loading ? (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-8">
                {[1, 2, 3].map((i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : configs.length === 0 ? (
              <EmptyState message="No threshold configurations found." />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-8">
                {configs.map((config) => (
                  <Card key={config.id}>
                    <div className="mb-4 flex items-start justify-between">
                      <div>
                        <p className="tech-label mb-1 !bg-transparent !p-0">
                          Metric
                        </p>
                        <h3 className="text-xl">
                          {METRIC_LABELS[config.metric_name] ?? 'Unknown'}
                        </h3>
                      </div>
                      <Button
                        size="small"
                        onClick={() => handleSaveConfig(config)}
                        disabled={updatingConfig === config.id}
                        variant={
                          updatingConfig === config.id ? 'default' : 'primary'
                        }
                      >
                        {updatingConfig === config.id ? 'Saving...' : 'Update'}
                      </Button>
                    </div>

                    <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-6 rounded-lg bg-surface-2 p-6">
                      <TextInput
                        label="Ideal Min"
                        type="number"
                        value={String(config.ideal_min)}
                        onChange={(e) =>
                          handleConfigChange(
                            config.id,
                            'ideal_min',
                            e.target.value
                          )
                        }
                      />
                      <TextInput
                        label="Ideal Max"
                        type="number"
                        value={String(config.ideal_max)}
                        onChange={(e) =>
                          handleConfigChange(
                            config.id,
                            'ideal_max',
                            e.target.value
                          )
                        }
                      />
                      <TextInput
                        label="Critical Min"
                        type="number"
                        value={String(config.critical_min)}
                        onChange={(e) =>
                          handleConfigChange(
                            config.id,
                            'critical_min',
                            e.target.value
                          )
                        }
                      />
                      <TextInput
                        label="Critical Max"
                        type="number"
                        value={String(config.critical_max)}
                        onChange={(e) =>
                          handleConfigChange(
                            config.id,
                            'critical_max',
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="mt-6 flex items-center justify-between text-[10px] text-cool-gray">
                      <span className="font-semibold">
                        ID: {config.id.toString().padStart(3, '0')}
                      </span>
                      <span>
                        Last updated:{' '}
                        {new Date(config.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Actuator Control */}
          <div className="mb-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b-2 border-surface-2 pb-4">
              <div>
                <h2 className="mb-1">Actuator Control</h2>
                <p className="text-sm text-content-2">
                  Direct hardware interaction and manual state management
                </p>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-8">
                {[1, 2, 3].map((i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : actuators.length === 0 ? (
              <EmptyState message="No actuators found." />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-8">
                {actuators.map((actuator) => (
                  <Card key={actuator.device_code}>
                    <div className="mb-6 flex items-start justify-between">
                      <div>
                        <p className="tech-label mb-1 !bg-transparent !p-0">
                          {actuator.type}
                        </p>
                        <h3 className="text-xl">{actuator.name}</h3>
                        <p className="mt-1 text-[10px] text-cool-gray">
                          CODE: {actuator.device_code}
                        </p>
                      </div>
                      <Badge
                        variant={
                          actuator.status === 'ON' ? 'green' : 'lightgray'
                        }
                      >
                        {actuator.status}
                      </Badge>
                    </div>

                    <div className="mt-4 flex gap-4">
                      <Button
                        variant={
                          actuator.status === 'ON' ? 'default' : 'primary'
                        }
                        onClick={() => handleToggle(actuator.device_code, 'ON')}
                        disabled={actuator.status === 'ON'}
                        size="small"
                        className="flex-1"
                      >
                        TURN ON
                      </Button>
                      <Button
                        variant="default"
                        onClick={() =>
                          handleToggle(actuator.device_code, 'OFF')
                        }
                        disabled={actuator.status === 'OFF'}
                        size="small"
                        className="flex-1"
                      >
                        TURN OFF
                      </Button>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <label className="text-[10px] font-semibold text-cool-gray">
                        OVERRIDE DURATION (MIN):
                      </label>
                      <div className="w-24">
                        <TextInput
                          aria-label="Override duration in minutes"
                          type="number"
                          sizeVariant="small"
                          value={String(
                            manualDurations[actuator.device_code] || 10
                          )}
                          onChange={(e) =>
                            handleDurationChange(
                              actuator.device_code,
                              e.target.value
                            )
                          }
                          min={1}
                        />
                      </div>
                    </div>

                    {actuator.mode === 'MANUAL' && (
                      <div className="mt-6">
                        <Button
                          variant="default"
                          size="small"
                          onClick={() => handleResumeAuto(actuator.device_code)}
                          className="w-full"
                        >
                          RESUME AUTO MODE
                        </Button>
                        {actuator.manual_expire_at && (
                          <div className="mt-4 rounded-sm bg-info/5 p-1.5 text-center">
                            <p className="text-[9px] font-bold uppercase text-action-blue">
                              Manual override expires at{' '}
                              {new Date(
                                actuator.manual_expire_at
                              ).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* System Logs */}
          <div>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b-2 border-surface-2 pb-4">
              <div>
                <h2 className="mb-1">System Logs</h2>
                <p className="text-sm text-content-2">
                  Audit trail of recent device actions and triggers
                </p>
              </div>
            </div>

            {loading ? (
              <div className="overflow-hidden rounded-xl border border-edge bg-surface p-6 shadow-sm">
                <ParagraphSkeleton />
              </div>
            ) : logs.length === 0 ? (
              <EmptyState message="No action history available for this period." />
            ) : (
              <div className="overflow-hidden rounded-xl border border-edge bg-surface shadow-sm">
                <Table>
                  <TableHead>
                    <HeaderRow>
                      <HeaderCell>Timestamp</HeaderCell>
                      <HeaderCell>Device Code</HeaderCell>
                      <HeaderCell>Action</HeaderCell>
                      <HeaderCell>Trigger</HeaderCell>
                      <HeaderCell>Audit Note</HeaderCell>
                    </HeaderRow>
                  </TableHead>
                  <TableBody>
                    {logs.map((log) => (
                      <Row key={log.id}>
                        <Cell className="whitespace-nowrap font-medium">
                          {new Date(log.action_time).toLocaleString([], {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </Cell>
                        <Cell className="font-mono text-dark-green">
                          {log.actuator_code}
                        </Cell>
                        <Cell>
                          <Badge
                            variant={
                              log.action === 'ON' ? 'green' : 'lightgray'
                            }
                          >
                            {log.action}
                          </Badge>
                        </Cell>
                        <Cell>
                          <Badge
                            variant={
                              log.trigger_source === 'manual' ? 'blue' : 'green'
                            }
                          >
                            {log.trigger_source}
                          </Badge>
                        </Cell>
                        <Cell className="italic text-content-2">
                          {log.note || 'No additional details.'}
                        </Cell>
                      </Row>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
