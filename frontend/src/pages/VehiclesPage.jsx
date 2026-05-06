import { useState } from 'react';
import { Car, Plus, Trash2, Battery, Calendar } from 'lucide-react';
import Layout from '../components/Layout';
import Card, { CardBody } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { LoadingSpinner, ErrorState } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { useVehicles } from '../hooks/useVehicles';
import { api } from '../lib/api';

const EV_MAKES = ['Tesla', 'Nissan', 'BMW', 'Hyundai', 'Kia', 'Chevrolet', 'Ford', 'Rivian', 'Lucid', 'Audi', 'Volkswagen', 'Porsche', 'Mercedes-Benz', 'Volvo', 'Other'];
const CURRENT_YEAR = new Date().getFullYear();

function validate(form) {
  const errors = {};
  if (!form.vin.trim())            errors.vin = 'VIN is required';
  else if (form.vin.trim().length !== 17) errors.vin = 'VIN must be exactly 17 characters';
  if (!form.make)                  errors.make = 'Make is required';
  if (!form.model.trim())          errors.model = 'Model is required';
  if (!form.year || isNaN(form.year) || +form.year < 2000 || +form.year > CURRENT_YEAR + 1)
    errors.year = `Year must be between 2000 and ${CURRENT_YEAR + 1}`;
  if (!form.batteryCapacityKwh || isNaN(form.batteryCapacityKwh) || +form.batteryCapacityKwh <= 0)
    errors.batteryCapacityKwh = 'Battery capacity must be a positive number';
  return errors;
}

const EMPTY_FORM = { vin: '', make: '', model: '', year: '', batteryCapacityKwh: '' };

export default function VehiclesPage() {
  const toast = useToast();
  const { vehicles, loading, error, reload } = useVehicles();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: null }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      await api.post('/vehicles', {
        vin: form.vin.trim().toUpperCase(),
        make: form.make,
        model: form.model.trim(),
        year: parseInt(form.year),
        batteryCapacityKwh: parseFloat(form.batteryCapacityKwh),
      });
      toast('Vehicle added successfully');
      setModalOpen(false);
      setForm(EMPTY_FORM);
      setErrors({});
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this vehicle and all its diagnostic data?')) return;
    setDeletingId(id);
    try {
      await api.delete(`/vehicles/${id}`);
      toast('Vehicle removed');
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <Layout><LoadingSpinner /></Layout>;
  if (error)   return <Layout><ErrorState message={error} onRetry={reload} /></Layout>;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Vehicles</h1>
            <p className="text-sm text-gray-500 mt-0.5">{vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} registered</p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" /> Add Vehicle
          </Button>
        </div>

        {vehicles.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No vehicles yet"
            description="Add your first EV to start tracking diagnostics and health metrics."
            action={<Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-1.5" /> Add Vehicle</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.map(v => (
              <Card key={v.id}>
                <CardBody>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-primary-50">
                        <Car className="w-5 h-5 text-primary-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{v.year} {v.make} {v.model}</p>
                        <p className="text-xs font-mono text-gray-500 mt-0.5">{v.vin}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(v.id)}
                      disabled={deletingId === v.id}
                      className="flex-shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-4 flex gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Battery className="w-3.5 h-3.5" /> {v.batteryCapacityKwh} kWh
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Added {new Date(v.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY_FORM); setErrors({}); }} title="Add New Vehicle">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="VIN"
            placeholder="e.g. 5YJSA1E26MF123456"
            value={form.vin}
            onChange={e => set('vin', e.target.value.toUpperCase())}
            error={errors.vin}
            maxLength={17}
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Make</label>
            <select
              className={`input-field ${errors.make ? 'border-red-400' : ''}`}
              value={form.make}
              onChange={e => set('make', e.target.value)}
            >
              <option value="">Select make…</option>
              {EV_MAKES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            {errors.make && <p className="text-xs text-red-600">{errors.make}</p>}
          </div>
          <Input
            label="Model"
            placeholder="e.g. Model 3"
            value={form.model}
            onChange={e => set('model', e.target.value)}
            error={errors.model}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Year"
              type="number"
              placeholder={String(CURRENT_YEAR)}
              value={form.year}
              onChange={e => set('year', e.target.value)}
              error={errors.year}
              min="2000"
              max={CURRENT_YEAR + 1}
            />
            <Input
              label="Battery Capacity (kWh)"
              type="number"
              placeholder="e.g. 82"
              value={form.batteryCapacityKwh}
              onChange={e => set('batteryCapacityKwh', e.target.value)}
              error={errors.batteryCapacityKwh}
              step="0.1"
              min="0"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => { setModalOpen(false); setForm(EMPTY_FORM); setErrors({}); }}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              Add Vehicle
            </Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
