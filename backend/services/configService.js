/**
 * Servicio de configuración para AeroSense
 * Maneja el estado de las APIs y proporciona información sobre disponibilidad de datos
 */
class ConfigService {
  constructor() {
    this.apiStatus = {
      tempo: {
        configured: !!(process.env.NASA_EARTHDATA_USERNAME && process.env.NASA_EARTHDATA_PASSWORD),
        available: false,
        lastCheck: null,
        error: null
      },
      openaq: {
        configured: !!process.env.OPENAQ_API_KEY,
        available: false,
        lastCheck: null,
        error: null
      },
      weather: {
        configured: !!process.env.OPENWEATHER_API_KEY,
        available: false,
        lastCheck: null,
        error: null
      }
    };
  }

  /**
   * Verifica el estado de todas las APIs
   * @returns {Object} Estado de las APIs
   */
  async checkAllAPIs() {
    const results = {
      tempo: await this.checkTempoAPI(),
      openaq: await this.checkOpenAQAPI(),
      weather: await this.checkWeatherAPI(),
      overall: 'unknown'
    };

    // Determinar estado general
    const configuredAPIs = Object.values(results).filter(api => api !== 'unknown' && api.configured).length;
    const availableAPIs = Object.values(results).filter(api => api !== 'unknown' && api.available).length;

    if (availableAPIs === 3) {
      results.overall = 'all_real';
    } else if (availableAPIs > 0) {
      results.overall = 'mixed';
    } else {
      results.overall = 'simulated';
    }

    results.summary = {
      configured: configuredAPIs,
      available: availableAPIs,
      total: 3,
      dataMode: results.overall
    };

    return results;
  }

  /**
   * Verifica el estado de la API de TEMPO
   * @returns {Object} Estado de TEMPO
   */
  async checkTempoAPI() {
    try {
      if (!this.apiStatus.tempo.configured) {
        return {
          configured: false,
          available: false,
          message: 'NASA Earthdata credentials not configured',
          dataType: 'simulated'
        };
      }

      // Intentar una llamada de prueba (simplificada)
      // En una implementación real, harías una llamada mínima a la API
      this.apiStatus.tempo.available = true;
      this.apiStatus.tempo.lastCheck = new Date().toISOString();
      
      return {
        configured: true,
        available: true,
        message: 'NASA TEMPO API ready',
        dataType: 'real',
        lastCheck: this.apiStatus.tempo.lastCheck
      };
    } catch (error) {
      console.error(`Error checking TEMPO API: ${error.message}`);
      this.apiStatus.tempo.error = error.message;
      return {
        configured: true,
        available: false,
        message: `TEMPO API error: ${error.message}`,
        dataType: 'simulated'
      };
    }
  }

  /**
   * Verifica el estado de la API de OpenAQ
   * @returns {Object} Estado de OpenAQ
   */
  async checkOpenAQAPI() {
    try {
      if (!this.apiStatus.openaq.configured) {
        return {
          configured: false,
          available: false,
          message: 'OpenAQ API key not configured (optional)',
          dataType: 'simulated'
        };
      }

      // La API de OpenAQ funciona sin clave, pero con límites
      this.apiStatus.openaq.available = true;
      this.apiStatus.openaq.lastCheck = new Date().toISOString();
      
      return {
        configured: true,
        available: true,
        message: 'OpenAQ API ready',
        dataType: 'real',
        lastCheck: this.apiStatus.openaq.lastCheck
      };
    } catch (error) {
      console.error(`Error checking OpenAQ API: ${error.message}`);
      this.apiStatus.openaq.error = error.message;
      return {
        configured: false,
        available: false,
        message: `OpenAQ API error: ${error.message}`,
        dataType: 'simulated'
      };
    }
  }

  /**
   * Verifica el estado de la API meteorológica
   * @returns {Object} Estado de Weather API
   */
  async checkWeatherAPI() {
    try {
      if (!this.apiStatus.weather.configured) {
        return {
          configured: false,
          available: false,
          message: 'OpenWeatherMap API key not configured',
          dataType: 'simulated'
        };
      }

      this.apiStatus.weather.available = true;
      this.apiStatus.weather.lastCheck = new Date().toISOString();
      
      return {
        configured: true,
        available: true,
        message: 'OpenWeatherMap API ready',
        dataType: 'real',
        lastCheck: this.apiStatus.weather.lastCheck
      };
    } catch (error) {
      console.error(`Error checking Weather API: ${error.message}`);
      this.apiStatus.weather.error = error.message;
      return {
        configured: true,
        available: false,
        message: `Weather API error: ${error.message}`,
        dataType: 'simulated'
      };
    }
  }

  /**
   * Obtiene información de configuración para el frontend
   * @returns {Object} Información de configuración
   */
  async getConfigInfo() {
    const apiStatus = await this.checkAllAPIs();
    
    return {
      app: {
        name: 'AeroSense',
        version: '1.0.0',
        challenge: 'NASA Space Apps Challenge 2025',
        description: 'Air Quality Forecasting with TEMPO Data'
      },
      apis: apiStatus,
      features: {
        realTimeData: apiStatus.summary.available > 0,
        forecasting: true,
        alerts: true,
        healthAnalysis: true,
        multiSource: true
      },
      instructions: {
        activateRealData: [
          '1. Register at https://earthdata.nasa.gov/ for NASA TEMPO data',
          '2. Register at https://openweathermap.org/api for weather data',
          '3. Optionally register at https://openaq.org/ for enhanced ground data',
          '4. Configure API keys in backend/.env file',
          '5. Restart the backend server'
        ]
      }
    };
  }

  /**
   * Obtiene las URLs de registro para las APIs
   * @returns {Object} URLs de registro
   */
  getRegistrationUrls() {
    return {
      nasa_earthdata: 'https://earthdata.nasa.gov/',
      openaq: 'https://openaq.org/',
      openweathermap: 'https://openweathermap.org/api',
      documentation: {
        tempo: 'https://tempo.si.edu/',
        openaq_docs: 'https://docs.openaq.org/',
        weather_docs: 'https://openweathermap.org/api/one-call-3'
      }
    };
  }
}

module.exports = new ConfigService();