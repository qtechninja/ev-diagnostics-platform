import { useState } from 'react';
import { ShoppingBag, ExternalLink, Wrench, Cpu, Package, Star } from 'lucide-react';
import Layout from '../components/Layout';
import VehicleSelector from '../components/VehicleSelector';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { LoadingSpinner, ErrorState } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { useVehicles, useRecommendations } from '../hooks/useVehicles';

const categoryIcon = {
  Parts:      Package,
  Electronics: Cpu,
  Service:    Wrench,
  Accessory:  Star,
};

const categoryColor = {
  Parts:      'primary',
  Electronics: 'success',
  Service:    'warning',
  Accessory:  'danger',
};

function RecCard({ rec }) {
  const Icon = categoryIcon[rec.category] || Package;
  return (
    <Card>
      <CardBody>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-gray-100">
            <Icon className="w-5 h-5 text-gray-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <p className="text-sm font-semibold text-gray-900">{rec.productName}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant={categoryColor[rec.category] || 'primary'}>{rec.category}</Badge>
                  <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{rec.dtcCode}</span>
                </div>
              </div>
              <a
                href={rec.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 flex items-center gap-1.5 btn-primary text-xs px-3 py-1.5"
              >
                View Deal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-sm text-gray-600 mt-2">{rec.reason}</p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default function RecommendationsPage() {
  const { vehicles, loading: vLoading, error: vError } = useVehicles();
  const [selectedId, setSelectedId] = useState(null);
  const effectiveId = selectedId ?? (vehicles[0]?.id ?? null);

  const { recommendations, loading: rLoading, error: rError } = useRecommendations(effectiveId);

  const grouped = recommendations.reduce((acc, r) => {
    (acc[r.category] = acc[r.category] || []).push(r);
    return acc;
  }, {});

  if (vLoading) return <Layout><LoadingSpinner /></Layout>;
  if (vError)   return <Layout><ErrorState message={vError} /></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recommendations</h1>
          <p className="text-sm text-gray-500 mt-0.5">Suggested products and services based on active fault codes</p>
        </div>

        {vehicles.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="No vehicles" description="Add a vehicle to see recommendations." />
        ) : (
          <>
            <VehicleSelector vehicles={vehicles} selectedId={effectiveId} onSelect={setSelectedId} />

            {rLoading ? <LoadingSpinner /> : rError ? <ErrorState message={rError} /> : (
              recommendations.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No recommendations"
                  description="No active fault codes with product matches for this vehicle."
                />
              ) : (
                <div className="space-y-8">
                  {Object.entries(grouped).map(([category, items]) => (
                    <div key={category}>
                      <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        {(() => { const Icon = categoryIcon[category] || Package; return <Icon className="w-4 h-4 text-gray-500" />; })()}
                        {category}
                        <span className="text-xs font-normal text-gray-400">({items.length})</span>
                      </h2>
                      <div className="space-y-3">
                        {items.map(r => <RecCard key={r.id} rec={r} />)}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
