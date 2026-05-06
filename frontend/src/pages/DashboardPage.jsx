import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Battery, Gauge, Thermometer, AlertTriangle, CheckCircle, Activity, ShoppingBag } from 'lucide-react';
import Layout from '../components/Layout';
import VehicleSelector from '../components/VehicleSelector';
import Card, { CardBody } from '../components/ui/Card';
import { SeverityBadge } from '../components/ui/Badge';
import { LoadingSpinner, ErrorState } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { useVehicles, useVehicleDiagnostics } from '../hooks/useVehicles';

function MetricCard({ icon: Icon, label, value, unit, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-50 text-primary-600',
    success: 'bg-emerald-50 text-emerald-600',
    warning: 'bg-amber-50 text-amber-600',
    danger:  'bg-red-50 text-red-600',
  };
  return (
    <Card>
      <CardBody className="flex items-start gap-4">
        <div className={`flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-0.5">
            {value != null ? value : '—'}
            {value != null && unit && <span className="text-sm font-medium text-gray-500 ml-1">{unit}</span>}
          </p>
        </div>
      </CardBody>
    </Card>
  );
}

function sohColor(soh) {
  if (soh >= 90) return 'success';
  if (soh >= 75) return 'warning';
  return 'danger';
}

function tempColor(t) {
  if (t < 45) return 'success';
  if (t < 60) return 'warning';
  return 'danger';
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { vehicles, loading: vLoading, error: vError } = useVehicles();
  const [selectedId, setSelectedId] = useState(null);

  const effectiveId = selectedId ?? (vehicles[0]?.id ?? null);
  const { diagnostics, loading: dLoading } = useVehicleDiagnostics(effectiveId);

  // Pick the latest snapshot values (first row has most recent recorded_at per dtcCode grouping)
  const latest = diagnostics[0];
  const criticalCount  = diagnostics.filter(d => d.severity === 'critical').length;
  const warningCount   = diagnostics.filter(d => d.severity === 'warning').length;

  if (vLoading) return <Layout><LoadingSpinner /></Layout>;
  if (vError)   return <Layout><ErrorState message={vError} /></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">Fleet health at a glance</p>
          </div>
          <button onClick={() => navigate('/vehicles')} className="btn-secondary text-sm self-start sm:self-auto">
            Manage Vehicles
          </button>
        </div>

        {vehicles.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No vehicles yet"
            description="Add your first EV to start monitoring diagnostics."
            action={<button onClick={() => navigate('/vehicles')} className="btn-primary">Add Vehicle</button>}
          />
        ) : (
          <>
            <VehicleSelector
              vehicles={vehicles}
              selectedId={effectiveId}
              onSelect={setSelectedId}
            />

            {dLoading ? <LoadingSpinner /> : (
              <>
                {/* Metric cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricCard
                    icon={Battery}
                    label="Battery SOH"
                    value={latest ? latest.batteryStateOfHealth : null}
                    unit="%"
                    color={latest ? sohColor(latest.batteryStateOfHealth) : 'primary'}
                  />
                  <MetricCard
                    icon={Gauge}
                    label="Est. Range"
                    value={latest ? latest.estimatedRangeKm : null}
                    unit="km"
                    color="primary"
                  />
                  <MetricCard
                    icon={Thermometer}
                    label="Motor Temp"
                    value={latest ? latest.motorTempC : null}
                    unit="°C"
                    color={latest ? tempColor(latest.motorTempC) : 'primary'}
                  />
                  <MetricCard
                    icon={AlertTriangle}
                    label="Active Faults"
                    value={diagnostics.length}
                    unit=""
                    color={criticalCount > 0 ? 'danger' : warningCount > 0 ? 'warning' : 'success'}
                  />
                </div>

                {/* Fault summary */}
                <Card>
                  <CardBody>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-semibold text-gray-900">Active Fault Codes</h2>
                      <button onClick={() => navigate('/diagnostics')} className="text-sm text-primary-600 font-medium hover:underline">
                        View full diagnostics →
                      </button>
                    </div>
                    {diagnostics.length === 0 ? (
                      <div className="flex items-center gap-3 py-4 text-emerald-700">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                        <span className="text-sm font-medium">No active fault codes — vehicle looks healthy</span>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {diagnostics.slice(0, 5).map(d => (
                          <div key={d.id} className="flex items-start justify-between gap-4 py-3">
                            <div className="min-w-0">
                              <span className="inline-block text-xs font-mono font-semibold bg-gray-100 text-gray-700 px-2 py-0.5 rounded mr-2">{d.dtcCode}</span>
                              <span className="text-sm text-gray-700">{d.description}</span>
                            </div>
                            <SeverityBadge severity={d.severity} />
                          </div>
                        ))}
                        {diagnostics.length > 5 && (
                          <p className="pt-3 text-sm text-gray-500">{diagnostics.length - 5} more codes — <button onClick={() => navigate('/diagnostics')} className="text-primary-600 font-medium hover:underline">view all</button></p>
                        )}
                      </div>
                    )}
                  </CardBody>
                </Card>

                {/* Quick-action cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card onClick={() => navigate('/diagnostics')} className="group">
                    <CardBody className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-50 text-primary-600 group-hover:bg-primary-100 transition-colors">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Run Diagnostics</p>
                        <p className="text-xs text-gray-500 mt-0.5">View live metrics and fault history</p>
                      </div>
                    </CardBody>
                  </Card>
                  <Card onClick={() => navigate('/recommendations')} className="group">
                    <CardBody className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-100 transition-colors">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">View Recommendations</p>
                        <p className="text-xs text-gray-500 mt-0.5">Parts and services for active codes</p>
                      </div>
                    </CardBody>
                  </Card>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
