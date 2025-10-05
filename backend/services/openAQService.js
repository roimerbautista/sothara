const axios = require('axios');
const moment = require('moment');

class OpenAQService {
  constructor() {
    this.baseUrl = process.env.OPENAQ_BASE_URL || 'https://api.openaq.org/v3';
    this.apiKey = process.env.OPENAQ_API_KEY; // Opcional, pero recomendado para mayor límite de requests
    
    // Configuración de parámetros
    this.defaultParams = {
      limit: 1000,
      sort: 'desc',
      order_by: 'datetime'
    };
    
    // Configuración de caché
    this.cacheEnabled = process.env.ENABLE_DATA_CACHING === 'true';
    this.cacheTTL = parseInt(process.env.CACHE_TTL_SECONDS) || 60;
    this.dataCache = new Map();
    
    // Rate limiting interno
    this.lastRequestTime = 0;
    this.minRequestInterval = 1000; // 1 segundo entre requests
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
      // Verificar caché primero
      const cacheKey = `openaq_${lat}_${lon}_${radius}_${parameter || 'all'}`;
      if (this.cacheEnabled && this.dataCache.has(cacheKey)) {
        const cached = this.dataCache.get(cacheKey);
        if (moment().diff(cached.timestamp, 'seconds') < this.cacheTTL) {
          console.log('Returning cached OpenAQ data');
          return cached.data;
        }
      }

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

      let realData = [];
      if (this.apiKey) {
        try {
          const response = await this.makeAPICall('/measurements', params);
          realData = response.results || [];
          console.log(`Successfully fetched ${realData.length} OpenAQ measurements`);
          console.log('Raw OpenAQ ground measurements data:', realData);
        } catch (apiError) {
          console.warn('Failed to fetch real OpenAQ data, returning empty array:', apiError.message);
        }
      } else {
        console.warn('OpenAQ API key not configured, returning empty array.');
      }
      
      const data = realData;

      const finalResponse = {
        success: true,
        data: data,
        metadata: {
          source: this.apiKey ? 'OpenAQ Network (Real)' : 'OpenAQ Network (API Key Missing)',
          searchRadius: `${radius} km`,
          location: { lat, lon },
          lastUpdate: moment().toISOString(),
          totalStations: Array.isArray(data) ? data.length : 0,
        }
      };

      // Guardar en caché
      if (this.cacheEnabled) {
        this.dataCache.set(cacheKey, {
          data: finalResponse,
          timestamp: moment()
        });
      }

      return finalResponse;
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
   * Realiza llamada a la API de OpenAQ con rate limiting
   * @param {string} endpoint - Endpoint de la API
   * @param {Object} params - Parámetros de la consulta
   * @returns {Object} Respuesta de la API
   */
  async makeAPICall(endpoint, params) {
    try {
      // Rate limiting interno
      const now = Date.now();
      const timeSinceLastRequest = now - this.lastRequestTime;
      if (timeSinceLastRequest < this.minRequestInterval) {
        await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest));
      }
      this.lastRequestTime = Date.now();

      const config = {
        method: 'GET',
        url: `${this.baseUrl}${endpoint}`,
        params,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'AeroSense/1.0.0 (NASA Space Apps Challenge 2025)'
        },
        timeout: 15000 // 15 segundos timeout
      };

      // Agregar API key si está disponible
      if (this.apiKey) {
        config.headers['X-API-Key'] = this.apiKey;
      }

      console.log(`Making OpenAQ API call to: ${config.url}`);
      console.log('Full API request details:', JSON.stringify(config, null, 2));
      const response = await axios(config);
      
      // Validar respuesta
      if (!response.data) {
        throw new Error('Empty response from OpenAQ API');
      }

      return response.data;
    } catch (error) {
      // Manejo específico de errores de API
      if (error.response) {
        // Error de respuesta HTTP
        const status = error.response.status;
        const message = error.response.data?.message || error.response.statusText;
        
        if (status === 429) {
          throw new Error('OpenAQ API rate limit exceeded. Please try again later.');
        } else if (status === 401) {
          throw new Error('OpenAQ API authentication failed. Check your API key.');
        } else if (status === 404) {
          throw new Error('OpenAQ API endpoint not found.');
        } else {
          throw new Error(`OpenAQ API error (${status}): ${message}`);
        }
      } else if (error.request) {
        // Error de red
        throw new Error('Network error connecting to OpenAQ API. Check your internet connection.');
      } else {
        // Error de configuración
        throw new Error(`OpenAQ API configuration error: ${error.message}`);
      }
    }
  }
  /**
   * Obtiene estaciones de monitoreo cercanas de OpenAQ
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {number} radius - Radio de búsqueda en km
   * @returns {Object} Lista de estaciones de monitoreo
   */
  async getNearbyStations(lat, lon, radius = 50) {
    try {
      const cacheKey = `openaq_stations_${lat}_${lon}_${radius}`;
      if (this.cacheEnabled && this.dataCache.has(cacheKey)) {
        const cached = this.dataCache.get(cacheKey);
        if (moment().diff(cached.timestamp, 'seconds') < this.cacheTTL) {
          console.log('Returning cached OpenAQ stations data');
          return cached.data;
        }
      }

      const params = {
        coordinates: `${lat},${lon}`,
        radius: radius * 1000, // Convertir a metros
        limit: 100,
        order_by: 'distance',
        sort: 'asc'
      };

      let realData = [];
      if (this.apiKey) {
        try {
          const response = await this.makeAPICall('/locations', params);
          realData = response.results || [];
          console.log(`Successfully fetched ${realData.length} OpenAQ stations`);
        } catch (apiError) {
          console.warn('Failed to fetch real OpenAQ stations data, returning empty array:', apiError.message);
        }
      } else {
        console.warn('OpenAQ API key not configured, returning empty array for stations.');
      }

      const data = realData.map(station => ({
        id: station.id,
        name: station.name,
        location: station.location,
        city: station.city,
        country: station.country,
        coordinates: station.coordinates,
        distance: station.distance,
        measurements: station.measurements, // Últimas mediciones disponibles
        updatedAt: station.updatedAt,
        parameters: station.parameters.map(p => p.parameter) // Solo nombres de parámetros
      }));

      const finalResponse = {
        success: true,
        data: data,
        metadata: {
          source: this.apiKey ? 'OpenAQ Network (Real)' : 'OpenAQ Network (API Key Missing)',
          searchRadius: `${radius} km`,
          location: { lat, lon },
          lastUpdate: moment().toISOString(),
          totalStations: data.length,
        }
      };

      if (this.cacheEnabled) {
        this.dataCache.set(cacheKey, {
          data: finalResponse,
          timestamp: moment()
        });
      }

      return finalResponse;
    } catch (error) {
      console.error('Error fetching OpenAQ stations data:', error);
      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  }
}

module.exports = new OpenAQService();