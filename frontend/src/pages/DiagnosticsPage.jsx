import { useState, useMemo } from 'react';
import { Activity, Battery, Gauge, Thermometer, TrendingUp, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import Layout from '../components/Layout';
import VehicleSelector from '../components/VehicleSelector';
import Card, { CardBody } from '../components/ui/Card';
import { SeverityBadge } from '../components/ui/Badge';
import { LoadingSpinner, ErrorState } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { useVehicles, useVehicleDiagnostics, useDiagnosticsHistory } from '../hooks/useVehicles';

const SEVERITY_ORDER = { critical: 0, warning: 1, info: 2 };

function MiniSparkline({ data, color = '#2563EB' }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 120, h = 36;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
      <circle cx={pts.split(' ').slice(-1)[0].split(',')[0]} cy={pts.split(' ').slice(-1)[0].split(',')[1]} r="3" fill={color} />
    </svg>
  );
}

function SeverityIcon({ severity }) {
  if (severity === 'critical') return <AlertCircle className="w-4 h-4 text-red-500" />;
  if (severity === 'warning')  return <AlertTriangle className="w-4 h-4 text-amber-500" />;
  return <Info className="w-4 h-4 text-emerald-500" />;
}

const actionMap = {
  critical: 'Schedule service immediately — do not delay.',
  warning:  'Monitor closely and book a service inspection soon.',
  info:     'No immediate action required — keep an eye on it.',
};

export default function DiagnosticsPage() {
  const { vehicles, loading: vLoading, error: vError } = useVehicles();
  const [selectedId, setSelectedId] = useState(null);
  const effectiveId = selectedId ?? (vehicles[0]?.id ?? null);

  const { diagnostics, loading: dLoading, error: dError, reload } = useVehicleDiagnostics(effectiveId);
  const { history } = useDiagnosticsHistory(effectiveId);

  const sorted = useMemo(() =>
    [...diagnostics].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]),
  [diagnostics]);

  const selectedVehicle = vehicles.find(v => v.id === effectiveId);

  // Build sparkline data from history
  const sohSeries  = history.map(r => r.batteryStateOfHealth);
  const rangeSeries = history.map(r => r.estimatedRangeKm);

  if (vLoading) return <Layout><LoadingSpinner /></Layout>;
  if (vError)   return <Layout><ErrorState message={vError} /></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Diagnostics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Live fault codes, metrics, and triage guidance</p>
        </div>

        {vehicles.length === 0 ? (
          <EmptyState icon={Activity} title="No vehicles" description="Add a vehicle first to view diagnostics." />
        ) : (
          <>
            <VehicleSelector vehicles={vehicles} selectedId={effectiveId} onSelect={setSelectedId} />

            {dLoading ? <LoadingSpinner /> : dError ? <ErrorState message={dError} onRetry={reload} /> : (
              <>
                {/* Trend cards */}
                {history.length > 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">SOH Trend</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">
                              {sohSeries.at(-1)?.toFixed(1)}%
                            </p>
                          </div>
                          <MiniSparkline data={sohSeries} color="#2563EB" />
                        </div>
                      </CardBody>
                    </Card>
                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Range Trend</p>
                            <p className="text-xl font-bold text-gray-900 mt-1">
                              {rangeSeries.at(-1)?.toFixed(0)} km
                            </p>
                          </div>
                          <MiniSparkline data={rangeSeries} color="#10B981" />
                        </div>
                      </CardBody>
                    </Card>
                  </div>
                )}

                {/* Fault codes */}
                {sorted.length === 0 ? (
                  <EmptyState icon={Activity} title="No active fault codes" description="This vehicle is running clean." />
                ) : (
                  <div className="space-y-3">
                    {sorted.map(d => (
                      <Card key={d.id}>
                        <CardBody>
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="mt-0.5"><SeverityIcon severity={d.severity} /></div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-mono font-bold bg-gray-100 text-gray-800 px-2 py-0.5 rounded">{d.dtcCode}</span>
                                  <SeverityBadge severity={d.severity} />
                                </div>
                                <p className="text-sm text-gray-700 mt-1.5">{d.description}</p>
                                <div className={`mt-2 text-xs px-3 py-1.5 rounded-lg font-medium inline-block ${
                                  d.severity === 'critical' ? 'bg-red-50 text-red-700' :
                                  d.severity === 'warning'  ? 'bg-amber-50 text-amber-700' :
                                  'bg-emerald-50 text-emerald-700'
                                }`}>
                                  {actionMap[d.severity]}
                                </div>
                              </div>
                            </div>
                            <div className="flex sm:flex-col gap-4 sm:gap-2 sm:items-end text-xs text-gray-500 flex-shrink-0">
                              <span className="flex items-center gap-1"><Battery className="w-3.5 h-3.5" /> {d.batteryStateOfHealth}%</span>
                              <span className="flex items-center gap-1"><Gauge className="w-3.5 h-3.5" /> {d.estimatedRangeKm} km</span>
                              <span className="flex items-center gap-1"><Thermometer className="w-3.5 h-3.5" /> {d.motorTempC}°C</span>
                            </div>
                          </div>
                        </CardBody>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
