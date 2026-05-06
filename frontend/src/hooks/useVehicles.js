import { useState, useEffect } from 'react';
import { api } from '../lib/api';

export function useVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    api.get('/vehicles')
      .then(r => setVehicles(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);
  return { vehicles, loading, error, reload: load };
}

export function useVehicleDiagnostics(vehicleId) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    if (!vehicleId) { setLoading(false); return; }
    setLoading(true);
    api.get(`/vehicles/${vehicleId}/diagnostics`)
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [vehicleId]);
  return { diagnostics: data, loading, error, reload: load };
}

export function useDiagnosticsHistory(vehicleId) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!vehicleId) { setLoading(false); return; }
    setLoading(true);
    api.get(`/vehicles/${vehicleId}/diagnostics/history`)
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [vehicleId]);

  return { history: data, loading, error };
}

export function useRecommendations(vehicleId) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!vehicleId) { setLoading(false); return; }
    setLoading(true);
    api.get(`/vehicles/${vehicleId}/recommendations`)
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [vehicleId]);

  return { recommendations: data, loading, error };
}
