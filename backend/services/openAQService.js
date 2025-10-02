const axios = require('axios');
const moment = require('moment');

class OpenAQService {
  constructor() {
    this.baseUrl = 'https://api.openaq.org/v2';
    this.apiKey = process.env.OPENAQ_API_KEY; // Opcional, pero recomendado para mayor límite de requests
    
    // Configuración de parámetros
    this.defaultParams = {
      limit: 1000,
      sort: 'desc',
      order_by: 'datetime'
    };
  }

  /**
   * Obtiene mediciones de calidad del aire de estaciones terrestres
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {number} radius - Radio de búsqueda en km
   * @param {string} parameter - Parámetro específico (pm25, no2, o3, etc.)
   * @returns {Object} Datos de calidad del aire de estaciones terrestres
   */
  async getGroundMeasurements(lat, lon, radius = 25, parameter = null) {
    try {
      const params = {
        coordinates: `${lat},${lon}`,
        radius: radius * 1000, // Convertir a metros
        date_from: moment().subtract(24, 'hours').toISOString(),
        date_to: moment().toISOString(),
        ...this.defaultParams
      };

      if (parameter) {
        params.parameter = parameter;
      }

      // En desarrollo, usar datos simulados
      const mockData = this.generateMockGroundData(lat, lon, radius, parameter);
      
      // En producción, descomentar para usar la API real:
      // const response = await this.makeAPICall('/measurements', params);
      
      return {
        success: true,
        data: mockData,
        metadata: {
          source: 'OpenAQ Network',
          searchRadius: `${radius} km`,
          location: { lat, lon },
          lastUpdate: moment().toISOString(),
          totalStations: mockData.length
        }
      };
    } catch (error) {
      console.error('Error fetching OpenAQ data:', error);
      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  }

  /**
   * Obtiene lista de estaciones cercanas
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {number} radius - Radio de búsqueda en km
   * @returns {Object} Lista de estaciones
   */
  async getNearbyStations(lat, lon, radius = 50) {
    try {
      const mockStations = this.generateMockStations(lat, lon, radius);
      
      return {
        success: true,
        stations: mockStations,
        metadata: {
          searchRadius: `${radius} km`,
          location: { lat, lon },
          totalFound: mockStations.length
        }
      };
    } catch (error) {
      console.error('Error fetching stations:', error);
      return {
        success: false,
        error: error.message,
        stations: []
      };
    }
  }

  /**
   * Genera datos simulados de estaciones terrestres
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {number} radius - Radio de búsqueda
   * @param {string} parameter - Parámetro específico
   * @returns {Array} Array de mediciones
   */
  generateMockGroundData(lat, lon, radius, parameter) {
    const measurements = [];
    const stations = this.generateMockStations(lat, lon, radius);
    
    stations.forEach(station => {
      const stationMeasurements = this.generateStationMeasurements(station, parameter);
      measurements.push(...stationMeasurements);
    });

    return measurements.sort((a, b) => new Date(b.date.utc) - new Date(a.date.utc));
  }

  /**
   * Genera estaciones simuladas
   * @param {number} centerLat - Latitud central
   * @param {number} centerLon - Longitud central
   * @param {number} radius - Radio de búsqueda
   * @returns {Array} Array de estaciones
   */
  generateMockStations(centerLat, centerLon, radius) {
    const stations = [];
    const stationCount = Math.floor(Math.random() * 8) + 3; // 3-10 estaciones

    for (let i = 0; i < stationCount; i++) {
      // Generar ubicación aleatoria dentro del radio
      const angle = Math.random() * 2 * Math.PI;
      const distance = Math.random() * radius;
      
      const lat = centerLat + (distance / 111) * Math.cos(angle); // Aproximación: 1 grado ≈ 111 km
      const lon = centerLon + (distance / (111 * Math.cos(centerLat * Math.PI / 180))) * Math.sin(angle);

      stations.push({
        id: `station_${i + 1}`,
        name: this.generateStationName(i),
        coordinates: {
          latitude: Math.round(lat * 10000) / 10000,
          longitude: Math.round(lon * 10000) / 10000
        },
        country: this.getCountryFromCoordinates(lat, lon),
        city: this.getCityFromCoordinates(lat, lon),
        entity: this.getRandomEntity(),
        sensorType: this.getRandomSensorType(),
        parameters: ['pm25', 'pm10', 'no2', 'o3', 'so2', 'co'],
        lastUpdated: moment().subtract(Math.floor(Math.random() * 60), 'minutes').toISOString(),
        isActive: Math.random() > 0.1 // 90% de estaciones activas
      });
    }

    return stations;
  }

  /**
   * Genera mediciones para una estación específica
   * @param {Object} station - Información de la estación
   * @param {string} parameter - Parámetro específico
   * @returns {Array} Array de mediciones
   */
  generateStationMeasurements(station, parameter) {
    const measurements = [];
    const parameters = parameter ? [parameter] : station.parameters;
    const hoursBack = 24;

    for (let hour = 0; hour < hoursBack; hour++) {
      const measurementTime = moment().subtract(hour, 'hours');
      
      parameters.forEach(param => {
        if (station.isActive && Math.random() > 0.05) { // 95% de disponibilidad de datos
          measurements.push({
            locationId: station.id,
            location: station.name,
            parameter: param,
            value: this.generateParameterValue(param, measurementTime.hour()),
            unit: this.getParameterUnit(param),
            date: {
              utc: measurementTime.toISOString(),
              local: measurementTime.format('YYYY-MM-DD HH:mm:ss')
            },
            coordinates: station.coordinates,
            country: station.country,
            city: station.city,
            entity: station.entity,
            sensorType: station.sensorType,
            attribution: [
              {
                name: station.entity,
                url: `https://example.com/station/${station.id}`
              }
            ],
            averagingPeriod: {
              value: 1,
              unit: 'hours'
            }
          });
        }
      });
    }

    return measurements;
  }

  /**
   * Genera valor realista para un parámetro específico
   * @param {string} parameter - Parámetro
   * @param {number} hour - Hora del día
   * @returns {number} Valor del parámetro
   */
  generateParameterValue(parameter, hour) {
    const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
    const isNight = hour >= 22 || hour <= 6;
    
    let baseValue, variation;
    
    switch (parameter) {
      case 'pm25':
        baseValue = isRushHour ? 35 : (isNight ? 15 : 25);
        variation = 15;
        break;
      case 'pm10':
        baseValue = isRushHour ? 50 : (isNight ? 25 : 35);
        variation = 20;
        break;
      case 'no2':
        baseValue = isRushHour ? 45 : (isNight ? 10 : 25);
        variation = 20;
        break;
      case 'o3':
        baseValue = isRushHour ? 30 : (isNight ? 20 : 60);
        variation = 25;
        break;
      case 'so2':
        baseValue = 8;
        variation = 5;
        break;
      case 'co':
        baseValue = isRushHour ? 2.5 : 1.2;
        variation = 1.0;
        break;
      default:
        baseValue = 20;
        variation = 10;
    }

    const value = baseValue + (Math.random() - 0.5) * variation;
    return Math.max(0, Math.round(value * 100) / 100);
  }

  /**
   * Obtiene la unidad para un parámetro
   * @param {string} parameter - Parámetro
   * @returns {string} Unidad
   */
  getParameterUnit(parameter) {
    const units = {
      'pm25': 'µg/m³',
      'pm10': 'µg/m³',
      'no2': 'µg/m³',
      'o3': 'µg/m³',
      'so2': 'µg/m³',
      'co': 'mg/m³'
    };
    return units[parameter] || 'µg/m³';
  }

  /**
   * Genera nombre de estación
   * @param {number} index - Índice de la estación
   * @returns {string} Nombre de la estación
   */
  generateStationName(index) {
    const prefixes = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste', 'Universidad', 'Hospital', 'Parque'];
    const suffixes = ['Monitoreo', 'Ambiental', 'Urbano', 'Industrial', 'Residencial'];
    
    const prefix = prefixes[index % prefixes.length];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    return `${prefix} ${suffix}`;
  }

  /**
   * Obtiene país basado en coordenadas (simplificado)
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @returns {string} Código de país
   */
  getCountryFromCoordinates(lat, lon) {
    if (lat >= 25 && lat <= 49 && lon >= -125 && lon <= -66) return 'US';
    if (lat >= 41 && lat <= 83 && lon >= -141 && lon <= -52) return 'CA';
    if (lat >= 14 && lat <= 33 && lon >= -118 && lon <= -86) return 'MX';
    return 'US'; // Default
  }

  /**
   * Obtiene ciudad basada en coordenadas (simplificado)
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @returns {string} Nombre de ciudad
   */
  getCityFromCoordinates(lat, lon) {
    const cities = ['Ciudad Central', 'Zona Norte', 'Área Sur', 'Distrito Este', 'Sector Oeste'];
    return cities[Math.floor(Math.random() * cities.length)];
  }

  /**
   * Obtiene entidad aleatoria
   * @returns {string} Nombre de entidad
   */
  getRandomEntity() {
    const entities = [
      'Agencia Ambiental Local',
      'Universidad Estatal',
      'Departamento de Salud',
      'Red Ciudadana',
      'Instituto Meteorológico'
    ];
    return entities[Math.floor(Math.random() * entities.length)];
  }

  /**
   * Obtiene tipo de sensor aleatorio
   * @returns {string} Tipo de sensor
   */
  getRandomSensorType() {
    const types = ['reference grade', 'low-cost sensor', 'government', 'research grade'];
    return types[Math.floor(Math.random() * types.length)];
  }

  /**
   * Compara datos TEMPO con mediciones terrestres para validación
   * @param {Object} tempoData - Datos TEMPO
   * @param {Object} groundData - Datos terrestres
   * @returns {Object} Análisis de comparación
   */
  async compareWithTempo(tempoData, groundData) {
    try {
      const comparison = {
        correlations: {},
        biases: {},
        validationMetrics: {},
        recommendations: []
      };

      // Analizar correlaciones para parámetros comunes
      const commonParameters = ['no2', 'o3'];
      
      commonParameters.forEach(param => {
        const tempoValues = this.extractTempoValues(tempoData, param);
        const groundValues = this.extractGroundValues(groundData, param);
        
        if (tempoValues.length > 0 && groundValues.length > 0) {
          comparison.correlations[param] = this.calculateCorrelation(tempoValues, groundValues);
          comparison.biases[param] = this.calculateBias(tempoValues, groundValues);
          comparison.validationMetrics[param] = this.calculateValidationMetrics(tempoValues, groundValues);
        }
      });

      // Generar recomendaciones
      comparison.recommendations = this.generateValidationRecommendations(comparison);

      return {
        success: true,
        comparison,
        metadata: {
          analysisTime: moment().toISOString(),
          dataPoints: {
            tempo: tempoData.length,
            ground: groundData.length
          }
        }
      };
    } catch (error) {
      console.error('Error comparing data:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Extrae valores TEMPO para un parámetro específico
   * @param {Array} tempoData - Datos TEMPO
   * @param {string} parameter - Parámetro
   * @returns {Array} Valores extraídos
   */
  extractTempoValues(tempoData, parameter) {
    return tempoData
      .filter(d => d.measurements && d.measurements[parameter.toUpperCase()])
      .map(d => d.measurements[parameter.toUpperCase()].value);
  }

  /**
   * Extrae valores terrestres para un parámetro específico
   * @param {Array} groundData - Datos terrestres
   * @param {string} parameter - Parámetro
   * @returns {Array} Valores extraídos
   */
  extractGroundValues(groundData, parameter) {
    return groundData
      .filter(d => d.parameter === parameter)
      .map(d => d.value);
  }

  /**
   * Calcula correlación entre dos arrays de valores
   * @param {Array} x - Valores X
   * @param {Array} y - Valores Y
   * @returns {number} Coeficiente de correlación
   */
  calculateCorrelation(x, y) {
    const n = Math.min(x.length, y.length);
    if (n < 2) return 0;

    const meanX = x.slice(0, n).reduce((a, b) => a + b) / n;
    const meanY = y.slice(0, n).reduce((a, b) => a + b) / n;

    let numerator = 0;
    let denomX = 0;
    let denomY = 0;

    for (let i = 0; i < n; i++) {
      const deltaX = x[i] - meanX;
      const deltaY = y[i] - meanY;
      numerator += deltaX * deltaY;
      denomX += deltaX * deltaX;
      denomY += deltaY * deltaY;
    }

    const correlation = numerator / Math.sqrt(denomX * denomY);
    return Math.round(correlation * 1000) / 1000;
  }

  /**
   * Calcula sesgo entre mediciones
   * @param {Array} tempo - Valores TEMPO
   * @param {Array} ground - Valores terrestres
   * @returns {number} Sesgo promedio
   */
  calculateBias(tempo, ground) {
    const n = Math.min(tempo.length, ground.length);
    if (n === 0) return 0;

    let totalBias = 0;
    for (let i = 0; i < n; i++) {
      totalBias += tempo[i] - ground[i];
    }

    return Math.round((totalBias / n) * 100) / 100;
  }

  /**
   * Calcula métricas de validación
   * @param {Array} tempo - Valores TEMPO
   * @param {Array} ground - Valores terrestres
   * @returns {Object} Métricas de validación
   */
  calculateValidationMetrics(tempo, ground) {
    const n = Math.min(tempo.length, ground.length);
    if (n === 0) return {};

    let rmse = 0;
    let mae = 0;

    for (let i = 0; i < n; i++) {
      const diff = tempo[i] - ground[i];
      rmse += diff * diff;
      mae += Math.abs(diff);
    }

    return {
      rmse: Math.round(Math.sqrt(rmse / n) * 100) / 100,
      mae: Math.round((mae / n) * 100) / 100,
      dataPoints: n
    };
  }

  /**
   * Genera recomendaciones basadas en la validación
   * @param {Object} comparison - Resultados de comparación
   * @returns {Array} Array de recomendaciones
   */
  generateValidationRecommendations(comparison) {
    const recommendations = [];

    Object.keys(comparison.correlations).forEach(param => {
      const correlation = comparison.correlations[param];
      const bias = comparison.biases[param];

      if (correlation > 0.8) {
        recommendations.push(`Excelente correlación para ${param.toUpperCase()} (r=${correlation})`);
      } else if (correlation > 0.6) {
        recommendations.push(`Buena correlación para ${param.toUpperCase()}, considerar calibración adicional`);
      } else {
        recommendations.push(`Correlación baja para ${param.toUpperCase()}, revisar metodología`);
      }

      if (Math.abs(bias) > 10) {
        recommendations.push(`Sesgo significativo detectado en ${param.toUpperCase()} (${bias} µg/m³)`);
      }
    });

    return recommendations;
  }

  /**
   * Realiza llamada a la API de OpenAQ
   * @param {string} endpoint - Endpoint de la API
   * @param {Object} params - Parámetros de la consulta
   * @returns {Object} Respuesta de la API
   */
  async makeAPICall(endpoint, params) {
    const config = {
      method: 'GET',
      url: `${this.baseUrl}${endpoint}`,
      params,
      headers: {}
    };

    if (this.apiKey) {
      config.headers['X-API-Key'] = this.apiKey;
    }

    const response = await axios(config);
    return response.data;
  }
}

module.exports = new OpenAQService();