import { Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import DashboardPage from './pages/DashboardPage';
import DiagnosticsPage from './pages/DiagnosticsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import VehiclesPage from './pages/VehiclesPage';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/"                element={<DashboardPage />} />
        <Route path="/diagnostics"     element={<DiagnosticsPage />} />
        <Route path="/recommendations" element={<RecommendationsPage />} />
        <Route path="/vehicles"        element={<VehiclesPage />} />
      </Routes>
    </ToastProvider>
  );
}
