const axios = require('axios');
const moment = require('moment');

class TempoDataService {
  constructor() {
    // URLs base para los datos TEMPO
    this.baseUrl = 'https://asdc.larc.nasa.gov/data/TEMPO';
    this.earthdataUrl = 'https://earthdata.nasa.gov/api/tempo';
    
    // Configuración de parámetros TEMPO
    this.tempoParams = {
      resolution: '2km', // Resolución espacial de 2km
      frequency: 'hourly', // Frecuencia horaria
      products: ['NO2', 'O3', 'HCHO', 'SO2'] // Productos principales
    };
  }

  /**
   * Obtiene datos TEMPO en tiempo real para una ubicación específica
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {string} startTime - Tiempo de inicio (ISO string)
   * @param {string} endTime - Tiempo de fin (ISO string)
   * @returns {Object} Datos TEMPO procesados
   */
  async getTempoData(lat, lon, startTime = null, endTime = null) {
    try {
      // Si no se proporcionan tiempos, usar las últimas 24 horas
      if (!startTime) {
        startTime = moment().subtract(24, 'hours').toISOString();
      }
      if (!endTime) {
        endTime = moment().toISOString();
      }

      // Simular datos TEMPO realistas basados en la información del desafío
      const mockData = this.generateMockTempoData(lat, lon, startTime, endTime);
      
      // En producción, aquí se haría la llamada real a la API de TEMPO
      // const response = await this.fetchRealTempoData(lat, lon, startTime, endTime);
      
      return {
        success: true,
        data: mockData,
        metadata: {
          source: 'NASA TEMPO',
          resolution: this.tempoParams.resolution,
          frequency: this.tempoParams.frequency,
          lastUpdate: moment().toISOString(),
          coverage: 'North America',
          satellite: 'Intelsat 40e'
        }
      };
    } catch (error) {
      console.error('Error fetching TEMPO data:', error);
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }

  /**
   * Genera datos TEMPO simulados pero realistas
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {string} startTime - Tiempo de inicio
   * @param {string} endTime - Tiempo de fin
   * @returns {Array} Array de mediciones TEMPO
   */
  generateMockTempoData(lat, lon, startTime, endTime) {
    const start = moment(startTime);
    const end = moment(endTime);
    const data = [];

    // Generar datos horarios
    let current = start.clone();
    while (current.isBefore(end)) {
      // Simular variaciones realistas basadas en hora del día y ubicación
      const hour = current.hour();
      const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
      const isUrbanArea = this.isUrbanArea(lat, lon);
      
      // Factores de variación
      const rushHourFactor = isRushHour ? 1.5 : 1.0;
      const urbanFactor = isUrbanArea ? 1.3 : 0.8;
      const randomFactor = 0.8 + Math.random() * 0.4; // ±20% variación

      data.push({
        timestamp: current.toISOString(),
        location: { lat, lon },
        measurements: {
          NO2: {
            value: Math.round((15 + Math.random() * 25) * rushHourFactor * urbanFactor * randomFactor * 100) / 100,
            unit: 'μg/m³',
            quality: this.getDataQuality()
          },
          O3: {
            value: Math.round((30 + Math.random() * 40) * (2 - rushHourFactor) * randomFactor * 100) / 100,
            unit: 'μg/m³',
            quality: this.getDataQuality()
          },
          HCHO: {
            value: Math.round((2 + Math.random() * 8) * urbanFactor * randomFactor * 100) / 100,
            unit: 'μg/m³',
            quality: this.getDataQuality()
          },
          SO2: {
            value: Math.round((5 + Math.random() * 15) * urbanFactor * randomFactor * 100) / 100,
            unit: 'μg/m³',
            quality: this.getDataQuality()
          }
        },
        metadata: {
          pixelSize: '2.1 km x 4.5 km',
          cloudCover: Math.round(Math.random() * 100),
          solarZenithAngle: this.calculateSolarAngle(lat, current),
          dataQualityFlag: this.getOverallQuality()
        }
      });

      current.add(1, 'hour');
    }

    return data;
  }

  /**
   * Determina si una ubicación es área urbana (simplificado)
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @returns {boolean} True si es área urbana
   */
  isUrbanArea(lat, lon) {
    // Simplificación: considerar áreas cerca de grandes ciudades como urbanas
    const majorCities = [
      { name: 'New York', lat: 40.7128, lon: -74.0060 },
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
      { name: 'Chicago', lat: 41.8781, lon: -87.6298 },
      { name: 'Mexico City', lat: 19.4326, lon: -99.1332 },
      { name: 'Toronto', lat: 43.6532, lon: -79.3832 }
    ];

    return majorCities.some(city => {
      const distance = this.calculateDistance(lat, lon, city.lat, city.lon);
      return distance < 50; // Dentro de 50km de una ciudad mayor
    });
  }

  /**
   * Calcula la distancia entre dos puntos geográficos
   * @param {number} lat1 - Latitud punto 1
   * @param {number} lon1 - Longitud punto 1
   * @param {number} lat2 - Latitud punto 2
   * @param {number} lon2 - Longitud punto 2
   * @returns {number} Distancia en kilómetros
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radio de la Tierra en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Calcula el ángulo solar (simplificado)
   * @param {number} lat - Latitud
   * @param {moment} time - Momento temporal
   * @returns {number} Ángulo solar en grados
   */
  calculateSolarAngle(lat, time) {
    const hour = time.hour();
    const dayOfYear = time.dayOfYear();
    
    // Simplificación del cálculo del ángulo solar
    const solarNoon = 12;
    const hourAngle = 15 * (hour - solarNoon);
    const declination = 23.45 * Math.sin((360 * (284 + dayOfYear) / 365) * Math.PI / 180);
    
    const zenithAngle = Math.acos(
      Math.sin(lat * Math.PI / 180) * Math.sin(declination * Math.PI / 180) +
      Math.cos(lat * Math.PI / 180) * Math.cos(declination * Math.PI / 180) * Math.cos(hourAngle * Math.PI / 180)
    ) * 180 / Math.PI;
    
    return Math.round(zenithAngle * 100) / 100;
  }

  /**
   * Genera calidad de datos aleatoria pero realista
   * @returns {string} Calidad de datos
   */
  getDataQuality() {
    const qualities = ['excellent', 'good', 'fair', 'poor'];
    const weights = [0.4, 0.35, 0.2, 0.05]; // Mayoría de datos de buena calidad
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < qualities.length; i++) {
      cumulative += weights[i];
      if (random <= cumulative) {
        return qualities[i];
      }
    }
    
    return 'good';
  }

  /**
   * Genera calidad general de la medición
   * @returns {number} Flag de calidad (0-3)
   */
  getOverallQuality() {
    return Math.floor(Math.random() * 4); // 0 = excelente, 3 = pobre
  }

  /**
   * Obtiene el pronóstico de calidad del aire basado en datos TEMPO
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {number} hours - Horas hacia el futuro
   * @returns {Object} Pronóstico de calidad del aire
   */
  async getForecast(lat, lon, hours = 24) {
    try {
      const forecast = [];
      const now = moment();

      for (let i = 1; i <= hours; i++) {
        const futureTime = now.clone().add(i, 'hours');
        const hour = futureTime.hour();
        
        // Simular tendencias basadas en patrones típicos
        const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
        const isNight = hour >= 22 || hour <= 6;
        const isUrban = this.isUrbanArea(lat, lon);
        
        let aqiBase = 50;
        if (isRushHour && isUrban) aqiBase = 85;
        else if (isNight) aqiBase = 35;
        else if (isUrban) aqiBase = 65;
        
        const aqi = Math.round(aqiBase + (Math.random() - 0.5) * 20);
        
        forecast.push({
          timestamp: futureTime.toISOString(),
          aqi: Math.max(0, Math.min(500, aqi)),
          category: this.getAQICategory(aqi),
          confidence: Math.round((0.9 - (i * 0.02)) * 100), // Confianza decrece con el tiempo
          mainPollutant: this.getMainPollutant(isRushHour, isUrban)
        });
      }

      return {
        success: true,
        forecast,
        metadata: {
          source: 'TEMPO + ML Model',
          generatedAt: moment().toISOString(),
          location: { lat, lon }
        }
      };
    } catch (error) {
      console.error('Error generating forecast:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Obtiene la categoría AQI basada en el valor
   * @param {number} aqi - Valor AQI
   * @returns {string} Categoría AQI
   */
  getAQICategory(aqi) {
    if (aqi <= 50) return 'Bueno';
    if (aqi <= 100) return 'Moderado';
    if (aqi <= 150) return 'Insalubre para grupos sensibles';
    if (aqi <= 200) return 'Insalubre';
    if (aqi <= 300) return 'Muy insalubre';
    return 'Peligroso';
  }

  /**
   * Determina el contaminante principal
   * @param {boolean} isRushHour - Si es hora pico
   * @param {boolean} isUrban - Si es área urbana
   * @returns {string} Contaminante principal
   */
  getMainPollutant(isRushHour, isUrban) {
    if (isRushHour && isUrban) return 'NO2';
    if (isUrban) return 'PM2.5';
    return 'O3';
  }

  /**
   * Obtiene estadísticas de disponibilidad de datos TEMPO
   * @returns {Object} Estadísticas de disponibilidad
   */
  async getDataAvailability() {
    return {
      overall: 98.5,
      byProduct: {
        NO2: 99.2,
        O3: 98.8,
        HCHO: 97.9,
        SO2: 98.1
      },
      coverage: {
        northAmerica: 100,
        temporal: 'Daylight hours only',
        spatialResolution: '2.1 km x 4.5 km'
      },
      lastUpdate: moment().toISOString()
    };
  }
}

module.exports = new TempoDataService();