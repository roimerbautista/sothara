const tempoDataService = require('../services/tempoDataService');
const openAQService = require('../services/openAQService');
const weatherService = require('../services/weatherService');
const configService = require('../services/configService');

/**
 * Obtiene datos TEMPO para una ubicación específica
 */
const getTempoData = async (req, res) => {
  try {
    const { lat, lon, startDate, endDate } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Latitud y longitud son requeridas' 
      });
    }

    const data = await tempoDataService.getTempoData(
      parseFloat(lat), 
      parseFloat(lon), 
      startDate, 
      endDate
    );

    const tempoApiStatus = await configService.checkTempoAPI();
    
    res.json({ ...data, apiStatus: tempoApiStatus });
  } catch (error) {
    console.error('Error en getTempoData:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

/**
 * Obtiene pronóstico basado en datos TEMPO
 */
const getTempoForecast = async (req, res) => {
  try {
    const { lat, lon, hours = 24 } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Latitud y longitud son requeridas' 
      });
    }

    const forecast = await tempoDataService.getForecast(
      parseFloat(lat), 
      parseFloat(lon), 
      parseInt(hours)
    );

    const tempoApiStatus = await configService.checkTempoAPI();
    
    res.json({ ...forecast, apiStatus: tempoApiStatus });
  } catch (error) {
    console.error('Error en getTempoForecast:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

/**
 * Obtiene datos integrados de múltiples fuentes
 */
const getIntegratedData = async (req, res) => {
  try {
    const { lat, lon, radius = 25 } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Latitud y longitud son requeridas' 
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const searchRadius = parseFloat(radius);

    // Obtener datos de todas las fuentes en paralelo
    const [tempoData, groundData, weatherData] = await Promise.all([
      tempoDataService.getTempoData(latitude, longitude),
      openAQService.getGroundMeasurements(latitude, longitude, searchRadius),
      weatherService.getCurrentWeather(latitude, longitude)
    ]);

    const apiStatus = await configService.checkAllAPIs();

    // Analizar impacto meteorológico
    const weatherImpact = await weatherService.analyzeWeatherImpact(
      weatherData.data, 
      tempoData.data
    );

    // Comparar datos TEMPO con mediciones terrestres
    const validation = await openAQService.compareWithTempo(
      tempoData.data || [], 
      groundData.data || []
    );

    const integratedResponse = {
      success: true,
      location: { lat: latitude, lon: longitude },
      timestamp: new Date().toISOString(),
      data: {
        satellite: tempoData,
        ground: groundData,
        weather: weatherData,
        analysis: {
          weather_impact: weatherImpact,
          data_validation: validation
        }
      },
      summary: {
        data_sources: 3,
        ground_stations: groundData.data?.length || 0,
        weather_conditions: weatherData.data?.weather?.main || 'Unknown',
        overall_air_quality: calculateOverallAQI(tempoData.data, groundData.data)
      },
      apiStatus: apiStatus // Incluir el estado de la API aquí
    };

    res.json(integratedResponse);
  } catch (error) {
    console.error('Error en getIntegratedData:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

/**
 * Obtiene estaciones de monitoreo cercanas
 */
const getNearbyStations = async (req, res) => {
  try {
    const { lat, lon, radius = 50 } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Latitud y longitud son requeridas' 
      });
    }

    const stations = await openAQService.getNearbyStations(
      parseFloat(lat), 
      parseFloat(lon), 
      parseFloat(radius)
    );

    const openAqApiStatus = await configService.checkOpenAQAPI();
    
    res.json({ ...stations, apiStatus: openAqApiStatus });
  } catch (error) {
    console.error('Error en getNearbyStations:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

/**
 * Obtiene pronóstico meteorológico extendido
 */
const getWeatherForecast = async (req, res) => {
  try {
    const { lat, lon, days = 5 } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Latitud y longitud son requeridas' 
      });
    }

    const forecast = await weatherService.getWeatherForecast(
      parseFloat(lat), 
      parseFloat(lon), 
      parseInt(days)
    );

    const weatherApiStatus = await configService.checkWeatherAPI();
    
    res.json({ ...forecast, apiStatus: weatherApiStatus });
  } catch (error) {
    console.error('Error en getWeatherForecast:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

/**
 * Obtiene estadísticas de disponibilidad de datos
 */
const getDataAvailability = async (req, res) => {
  try {
    const availability = await tempoDataService.getDataAvailability();
    const tempoApiStatus = await configService.checkTempoAPI();
    res.json({ ...availability, apiStatus: tempoApiStatus });
  } catch (error) {
    console.error('Error en getDataAvailability:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

/**
 * Obtiene análisis de calidad del aire para múltiples ubicaciones
 */
const getRegionalAnalysis = async (req, res) => {
  try {
    const { locations } = req.body; // Array de {lat, lon, name}
    
    if (!locations || !Array.isArray(locations)) {
      return res.status(400).json({ 
        error: 'Se requiere un array de ubicaciones' 
      });
    }

    const analysisPromises = locations.map(async (location) => {
      try {
        const [tempoData, groundData, weatherData] = await Promise.all([
          tempoDataService.getTempoData(location.lat, location.lon),
          openAQService.getGroundMeasurements(location.lat, location.lon, 15),
          weatherService.getCurrentWeather(location.lat, location.lon)
        ]);

        const apiStatus = await configService.checkAllAPIs();

        return {
          location: location,
          aqi: calculateLocationAQI(tempoData.data, groundData.data),
          weather: weatherData.data?.weather?.main || 'Unknown',
          data_quality: assessDataQuality(tempoData, groundData),
          timestamp: new Date().toISOString(),
          apiStatus: apiStatus // Incluir el estado de la API aquí
        };
      } catch (error) {
        return {
          location: location,
          error: error.message,
          timestamp: new Date().toISOString()
        };
      }
    });

    const results = await Promise.all(analysisPromises);
    
    res.json({
      success: true,
      regional_analysis: results,
      summary: {
        total_locations: locations.length,
        successful_analyses: results.filter(r => !r.error).length,
        average_aqi: calculateAverageAQI(results),
        generated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error en getRegionalAnalysis:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

// Funciones auxiliares
function calculateOverallAQI(tempoData, groundData) {
  // Simplificación: calcular AQI basado en datos disponibles
  if (!tempoData || tempoData.length === 0) return 'No data';
  
  const latestTempo = tempoData[tempoData.length - 1];
  if (!latestTempo || !latestTempo.measurements) return 'No data';
  
  const no2 = latestTempo.measurements.NO2?.value || 0;
  const o3 = latestTempo.measurements.O3?.value || 0;
  
  // Conversión simplificada a AQI
  const no2_aqi = Math.min(Math.round(no2 * 2), 500);
  const o3_aqi = Math.min(Math.round(o3 * 1.5), 500);
  
  const maxAQI = Math.max(no2_aqi, o3_aqi);
  
  if (maxAQI <= 50) return 'Bueno';
  if (maxAQI <= 100) return 'Moderado';
  if (maxAQI <= 150) return 'Insalubre para grupos sensibles';
  if (maxAQI <= 200) return 'Insalubre';
  return 'Muy insalubre';
}

function calculateLocationAQI(tempoData, groundData) {
  // Similar al anterior pero retorna valor numérico
  if (!tempoData || tempoData.length === 0) return null;
  
  const latestTempo = tempoData[tempoData.length - 1];
  if (!latestTempo || !latestTempo.measurements) return null;
  
  const no2 = latestTempo.measurements.NO2?.value || 0;
  const o3 = latestTempo.measurements.O3?.value || 0;
  
  const no2_aqi = Math.min(Math.round(no2 * 2), 500);
  const o3_aqi = Math.min(Math.round(o3 * 1.5), 500);
  
  return Math.max(no2_aqi, o3_aqi);
}

function assessDataQuality(tempoData, groundData) {
  let score = 0;
  let factors = 0;
  
  if (tempoData.success) {
    score += 3;
    factors++;
  }
  
  if (groundData.success && groundData.data && groundData.data.length > 0) {
    score += 2;
    factors++;
  }
  
  if (factors === 0) return 'No data';
  
  const average = score / factors;
  if (average >= 2.5) return 'Excellent';
  if (average >= 2) return 'Good';
  if (average >= 1.5) return 'Fair';
  return 'Poor';
}

function calculateAverageAQI(results) {
  const validResults = results.filter(r => !r.error && r.aqi !== null);
  if (validResults.length === 0) return null;
  
  const sum = validResults.reduce((acc, r) => acc + r.aqi, 0);
  return Math.round(sum / validResults.length);
}

module.exports = {
  getTempoData,
  getTempoForecast,
  getIntegratedData,
  getNearbyStations,
  getWeatherForecast,
  getDataAvailability,
  getRegionalAnalysis
};