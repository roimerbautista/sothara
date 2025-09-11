
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import DashboardPage from './pages/Dashboard/DashboardPage';
import AuthPage from './pages/auth/AuthPage';
import TempoDataPage from './pages/TempoData/TempoDataPage';
import AirQualityPage from './pages/AirQuality/AirQualityPage';
import WaterQualityPage from './pages/WaterQuality/WaterQualityPage';
import SoilDataPage from './pages/SoilData/SoilDataPage';
import SatelliteImageryPage from './pages/SatelliteImagery/SatelliteImageryPage';
import ForestryPage from './pages/Forestry/ForestryPage';
import ClimateChangePage from './pages/ClimateChange/ClimateChangePage';
import AlertsPage from './pages/Alerts/AlertsPage';
import StationsPage from './pages/Stations/StationsPage';
import ForecastsPage from './pages/Forecasts/ForecastsPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        {/* Rutas protegidas que requieren autenticación */}
        <Route path="/app" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="/app/tempo-data" element={<TempoDataPage />} />
          <Route path="/app/air-quality" element={<AirQualityPage />} />
          <Route path="/app/water-quality" element={<WaterQualityPage />} />
          <Route path="/app/soil-data" element={<SoilDataPage />} />
          <Route path="/app/satellite-imagery" element={<SatelliteImageryPage />} />
          <Route path="/app/forestry" element={<ForestryPage />} />
          <Route path="/app/climate-change" element={<ClimateChangePage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="stations" element={<StationsPage />} />
          <Route path="forecasts" element={<ForecastsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
