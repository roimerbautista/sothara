
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import DashboardPage from './pages/Dashboard/DashboardPage';
import AuthPage from './pages/auth/AuthPage';
import TempoDataPage from './pages/TempoData/TempoDataPage';
import AirQualityPage from './pages/AirQuality/AirQualityPage';
import AlertsPage from './pages/Alerts/AlertsPage';
import ForecastsPage from './pages/Forecasts/ForecastsPage';
import AnalyticsPage from './pages/Analytics/AnalyticsPage';
import HealthImpactPage from './pages/HealthImpact/HealthImpactPage';
import ProfilePage from './pages/Profile/ProfilePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/auth" element={<AuthPage />} />
        {/* Rutas principales de AeroSense */}
        <Route path="/app" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="tempo-data" element={<TempoDataPage />} />
          <Route path="air-quality" element={<AirQualityPage />} />
          <Route path="forecasts" element={<ForecastsPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="health-impact" element={<HealthImpactPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
