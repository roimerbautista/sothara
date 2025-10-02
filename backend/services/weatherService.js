const axios = require('axios');
const moment = require('moment');

class WeatherService {
  constructor() {
    this.openWeatherApiKey = process.env.OPENWEATHER_API_KEY;
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
    this.oneCallUrl = 'https://api.openweathermap.org/data/3.0/onecall';
    
    // Parámetros meteorológicos relevantes para calidad del aire
    this.relevantParams = [
      'temperature',
      'humidity',
      'pressure',
      'wind_speed',
      'wind_direction',
      'precipitation',
      'cloud_cover',
      'uv_index',
      'visibility'
    ];
  }

  /**
   * Obtiene datos meteorológicos actuales para una ubicación
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @returns {Object} Datos meteorológicos actuales
   */
  async getCurrentWeather(lat, lon) {
    try {
      // En desarrollo, usar datos simulados
      const mockData = this.generateMockCurrentWeather(lat, lon);
      
      // En producción, descomentar para usar la API real:
      // const response = await this.makeWeatherAPICall('/weather', { lat, lon });
      
      return {
        success: true,
        data: mockData,
        metadata: {
          source: 'OpenWeatherMap',
          location: { lat, lon },
          timestamp: moment().toISOString()
        }
      };
    } catch (error) {
      console.error('Error fetching current weather:', error);
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }

  /**
   * Obtiene pronóstico meteorológico extendido
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {number} days - Días de pronóstico
   * @returns {Object} Pronóstico meteorológico
   */
  async getWeatherForecast(lat, lon, days = 5) {
    try {
      const mockForecast = this.generateMockForecast(lat, lon, days);
      
      return {
        success: true,
        forecast: mockForecast,
        metadata: {
          source: 'OpenWeatherMap',
          location: { lat, lon },
          forecastDays: days,
          generatedAt: moment().toISOString()
        }
      };
    } catch (error) {
      console.error('Error fetching weather forecast:', error);
      return {
        success: false,
        error: error.message,
        forecast: []
      };
    }
  }

  /**
   * Analiza el impacto meteorológico en la calidad del aire
   * @param {Object} weatherData - Datos meteorológicos
   * @param {Object} airQualityData - Datos de calidad del aire
   * @returns {Object} Análisis de impacto
   */
  async analyzeWeatherImpact(weatherData, airQualityData) {
    try {
      const analysis = {
        dispersionConditions: this.analyzeDispersionConditions(weatherData),
        inversionRisk: this.assessInversionRisk(weatherData),
        precipitationEffect: this.analyzePrecipitationEffect(weatherData),
        windPatterns: this.analyzeWindPatterns(weatherData),
        temperatureEffects: this.analyzeTemperatureEffects(weatherData),
        overallImpact: 'moderate',
        recommendations: []
      };

      // Determinar impacto general
      analysis.overallImpact = this.calculateOverallImpact(analysis);
      
      // Generar recomendaciones
      analysis.recommendations = this.generateWeatherRecommendations(analysis);

      return {
        success: true,
        analysis,
        metadata: {
          analysisTime: moment().toISOString(),
          factors: Object.keys(analysis).length - 2 // Excluir overallImpact y recommendations
        }
      };
    } catch (error) {
      console.error('Error analyzing weather impact:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Genera datos meteorológicos actuales simulados
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @returns {Object} Datos meteorológicos simulados
   */
  generateMockCurrentWeather(lat, lon) {
    const season = this.getSeason(lat);
    const hour = moment().hour();
    const isDay = hour >= 6 && hour <= 18;

    // Temperatura base según latitud y estación
    let baseTemp = 20;
    if (Math.abs(lat) > 45) baseTemp = 5; // Latitudes altas
    else if (Math.abs(lat) < 25) baseTemp = 28; // Latitudes tropicales

    if (season === 'winter') baseTemp -= 10;
    else if (season === 'summer') baseTemp += 8;

    // Variación diurna
    const tempVariation = isDay ? 5 : -8;
    const temperature = baseTemp + tempVariation + (Math.random() - 0.5) * 6;

    return {
      temperature: Math.round(temperature * 10) / 10,
      feels_like: Math.round((temperature + (Math.random() - 0.5) * 3) * 10) / 10,
      humidity: Math.round(40 + Math.random() * 40), // 40-80%
      pressure: Math.round(1013 + (Math.random() - 0.5) * 30), // 998-1028 hPa
      wind: {
        speed: Math.round((2 + Math.random() * 15) * 10) / 10, // 2-17 m/s
        direction: Math.round(Math.random() * 360), // 0-360 grados
        gust: Math.round((3 + Math.random() * 20) * 10) / 10
      },
      visibility: Math.round((5 + Math.random() * 15) * 1000), // 5-20 km en metros
      clouds: Math.round(Math.random() * 100), // 0-100%
      uv_index: isDay ? Math.round(Math.random() * 11) : 0, // 0-11
      weather: {
        main: this.getWeatherCondition(),
        description: this.getWeatherDescription()
      },
      precipitation: {
        last_hour: Math.random() > 0.8 ? Math.round(Math.random() * 5 * 10) / 10 : 0,
        probability: Math.round(Math.random() * 100)
      },
      air_quality_factors: {
        mixing_height: Math.round(500 + Math.random() * 2000), // metros
        atmospheric_stability: this.getAtmosphericStability(),
        inversion_strength: Math.round(Math.random() * 10), // 0-10 escala
        ventilation_coefficient: Math.round((1000 + Math.random() * 9000) * 10) / 10
      }
    };
  }

  /**
   * Genera pronóstico meteorológico simulado
   * @param {number} lat - Latitud
   * @param {number} lon - Longitud
   * @param {number} days - Días de pronóstico
   * @returns {Array} Array de pronósticos diarios
   */
  generateMockForecast(lat, lon, days) {
    const forecast = [];
    const currentWeather = this.generateMockCurrentWeather(lat, lon);

    for (let i = 0; i < days; i++) {
      const date = moment().add(i, 'days');
      
      // Variación gradual desde el clima actual
      const tempVariation = (Math.random() - 0.5) * 8;
      const temp = currentWeather.temperature + tempVariation;

      forecast.push({
        date: date.format('YYYY-MM-DD'),
        temperature: {
          min: Math.round((temp - 5) * 10) / 10,
          max: Math.round((temp + 8) * 10) / 10,
          avg: Math.round(temp * 10) / 10
        },
        humidity: Math.round(40 + Math.random() * 40),
        pressure: Math.round(1013 + (Math.random() - 0.5) * 25),
        wind: {
          speed: Math.round((3 + Math.random() * 12) * 10) / 10,
          direction: Math.round(Math.random() * 360),
          max_gust: Math.round((5 + Math.random() * 18) * 10) / 10
        },
        precipitation: {
          total: Math.random() > 0.7 ? Math.round(Math.random() * 15 * 10) / 10 : 0,
          probability: Math.round(Math.random() * 100),
          type: this.getPrecipitationType(temp)
        },
        clouds: Math.round(Math.random() * 100),
        uv_index: Math.round(Math.random() * 11),
        weather: {
          main: this.getWeatherCondition(),
          description: this.getWeatherDescription()
        },
        air_quality_impact: {
          dispersion_potential: this.getDispersionPotential(),
          pollution_accumulation_risk: this.getPollutionRisk(),
          recommended_activities: this.getActivityRecommendations()
        }
      });
    }

    return forecast;
  }

  /**
   * Analiza condiciones de dispersión atmosférica
   * @param {Object} weatherData - Datos meteorológicos
   * @returns {Object} Análisis de dispersión
   */
  analyzeDispersionConditions(weatherData) {
    const windSpeed = weatherData.wind?.speed || 0;
    const mixingHeight = weatherData.air_quality_factors?.mixing_height || 1000;
    const stability = weatherData.air_quality_factors?.atmospheric_stability || 'neutral';

    let dispersionIndex = 0;

    // Evaluar velocidad del viento
    if (windSpeed > 5) dispersionIndex += 3;
    else if (windSpeed > 2) dispersionIndex += 2;
    else dispersionIndex += 1;

    // Evaluar altura de mezcla
    if (mixingHeight > 1500) dispersionIndex += 3;
    else if (mixingHeight > 800) dispersionIndex += 2;
    else dispersionIndex += 1;

    // Evaluar estabilidad atmosférica
    if (stability === 'unstable') dispersionIndex += 3;
    else if (stability === 'neutral') dispersionIndex += 2;
    else dispersionIndex += 1;

    const conditions = ['poor', 'fair', 'good', 'excellent'];
    const conditionIndex = Math.min(Math.floor(dispersionIndex / 3), 3);

    return {
      index: dispersionIndex,
      condition: conditions[conditionIndex],
      factors: {
        wind_speed: windSpeed,
        mixing_height: mixingHeight,
        atmospheric_stability: stability
      }
    };
  }

  /**
   * Evalúa riesgo de inversión térmica
   * @param {Object} weatherData - Datos meteorológicos
   * @returns {Object} Evaluación de riesgo de inversión
   */
  assessInversionRisk(weatherData) {
    const hour = moment().hour();
    const windSpeed = weatherData.wind?.speed || 0;
    const cloudCover = weatherData.clouds || 0;
    const temperature = weatherData.temperature || 15;

    let riskScore = 0;

    // Hora del día (madrugada = mayor riesgo)
    if (hour >= 22 || hour <= 6) riskScore += 3;
    else if (hour >= 18 || hour <= 8) riskScore += 2;
    else riskScore += 1;

    // Velocidad del viento (menor viento = mayor riesgo)
    if (windSpeed < 2) riskScore += 3;
    else if (windSpeed < 4) riskScore += 2;
    else riskScore += 1;

    // Cobertura nubosa (cielo despejado = mayor riesgo nocturno)
    if (cloudCover < 20 && (hour >= 20 || hour <= 6)) riskScore += 2;
    else if (cloudCover < 50) riskScore += 1;

    const riskLevels = ['low', 'moderate', 'high', 'very_high'];
    const riskIndex = Math.min(Math.floor(riskScore / 2), 3);

    return {
      level: riskLevels[riskIndex],
      score: riskScore,
      factors: {
        time_of_day: hour,
        wind_speed: windSpeed,
        cloud_cover: cloudCover,
        temperature: temperature
      }
    };
  }

  /**
   * Analiza efecto de la precipitación
   * @param {Object} weatherData - Datos meteorológicos
   * @returns {Object} Análisis de precipitación
   */
  analyzePrecipitationEffect(weatherData) {
    const precipitation = weatherData.precipitation?.last_hour || 0;
    const probability = weatherData.precipitation?.probability || 0;
    const humidity = weatherData.humidity || 50;

    let cleansingEffect = 'none';
    let particleRemoval = 0;

    if (precipitation > 2) {
      cleansingEffect = 'high';
      particleRemoval = 70;
    } else if (precipitation > 0.5) {
      cleansingEffect = 'moderate';
      particleRemoval = 40;
    } else if (precipitation > 0) {
      cleansingEffect = 'low';
      particleRemoval = 15;
    }

    return {
      cleansing_effect: cleansingEffect,
      particle_removal_percentage: particleRemoval,
      current_precipitation: precipitation,
      forecast_probability: probability,
      humidity_factor: humidity > 80 ? 'high' : humidity > 60 ? 'moderate' : 'low'
    };
  }

  /**
   * Analiza patrones de viento
   * @param {Object} weatherData - Datos meteorológicos
   * @returns {Object} Análisis de viento
   */
  analyzeWindPatterns(weatherData) {
    const windSpeed = weatherData.wind?.speed || 0;
    const windDirection = weatherData.wind?.direction || 0;
    const windGust = weatherData.wind?.gust || windSpeed;

    let transportCapacity = 'low';
    let dispersionEffectiveness = 'poor';

    if (windSpeed > 8) {
      transportCapacity = 'high';
      dispersionEffectiveness = 'excellent';
    } else if (windSpeed > 4) {
      transportCapacity = 'moderate';
      dispersionEffectiveness = 'good';
    } else if (windSpeed > 2) {
      transportCapacity = 'low';
      dispersionEffectiveness = 'fair';
    }

    return {
      speed: windSpeed,
      direction: windDirection,
      gust_factor: Math.round((windGust / windSpeed) * 100) / 100,
      transport_capacity: transportCapacity,
      dispersion_effectiveness: dispersionEffectiveness,
      direction_category: this.getWindDirectionCategory(windDirection)
    };
  }

  /**
   * Analiza efectos de la temperatura
   * @param {Object} weatherData - Datos meteorológicos
   * @returns {Object} Análisis de temperatura
   */
  analyzeTemperatureEffects(weatherData) {
    const temperature = weatherData.temperature || 15;
    const feelsLike = weatherData.feels_like || temperature;

    let photochemicalActivity = 'low';
    let convectionStrength = 'weak';

    if (temperature > 25) {
      photochemicalActivity = 'high';
      convectionStrength = 'strong';
    } else if (temperature > 15) {
      photochemicalActivity = 'moderate';
      convectionStrength = 'moderate';
    }

    return {
      current: temperature,
      feels_like: feelsLike,
      photochemical_activity: photochemicalActivity,
      convection_strength: convectionStrength,
      thermal_stability: temperature > 20 ? 'unstable' : 'stable'
    };
  }

  /**
   * Calcula impacto meteorológico general
   * @param {Object} analysis - Análisis completo
   * @returns {string} Impacto general
   */
  calculateOverallImpact(analysis) {
    let score = 0;

    // Condiciones de dispersión
    if (analysis.dispersionConditions.condition === 'excellent') score += 3;
    else if (analysis.dispersionConditions.condition === 'good') score += 2;
    else if (analysis.dispersionConditions.condition === 'fair') score += 1;

    // Riesgo de inversión (invertido)
    if (analysis.inversionRisk.level === 'low') score += 3;
    else if (analysis.inversionRisk.level === 'moderate') score += 2;
    else if (analysis.inversionRisk.level === 'high') score += 1;

    // Efecto de precipitación
    if (analysis.precipitationEffect.cleansing_effect === 'high') score += 2;
    else if (analysis.precipitationEffect.cleansing_effect === 'moderate') score += 1;

    if (score >= 7) return 'favorable';
    else if (score >= 4) return 'moderate';
    else return 'unfavorable';
  }

  /**
   * Genera recomendaciones basadas en condiciones meteorológicas
   * @param {Object} analysis - Análisis meteorológico
   * @returns {Array} Array de recomendaciones
   */
  generateWeatherRecommendations(analysis) {
    const recommendations = [];

    if (analysis.dispersionConditions.condition === 'poor') {
      recommendations.push('Condiciones de dispersión pobres - evitar actividades al aire libre');
    }

    if (analysis.inversionRisk.level === 'high' || analysis.inversionRisk.level === 'very_high') {
      recommendations.push('Alto riesgo de inversión térmica - contaminantes pueden acumularse');
    }

    if (analysis.precipitationEffect.cleansing_effect === 'high') {
      recommendations.push('Precipitación ayudará a limpiar el aire de partículas');
    }

    if (analysis.windPatterns.dispersion_effectiveness === 'poor') {
      recommendations.push('Vientos débiles - limitada dispersión de contaminantes');
    }

    if (analysis.temperatureEffects.photochemical_activity === 'high') {
      recommendations.push('Temperaturas altas favorecen formación de ozono');
    }

    if (recommendations.length === 0) {
      recommendations.push('Condiciones meteorológicas normales para calidad del aire');
    }

    return recommendations;
  }

  // Métodos auxiliares
  getSeason(lat) {
    const month = moment().month();
    const isNorthern = lat > 0;
    
    if (isNorthern) {
      if (month >= 2 && month <= 4) return 'spring';
      if (month >= 5 && month <= 7) return 'summer';
      if (month >= 8 && month <= 10) return 'autumn';
      return 'winter';
    } else {
      if (month >= 2 && month <= 4) return 'autumn';
      if (month >= 5 && month <= 7) return 'winter';
      if (month >= 8 && month <= 10) return 'spring';
      return 'summer';
    }
  }

  getWeatherCondition() {
    const conditions = ['Clear', 'Clouds', 'Rain', 'Drizzle', 'Mist', 'Fog'];
    const weights = [0.3, 0.3, 0.15, 0.1, 0.1, 0.05];
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < conditions.length; i++) {
      cumulative += weights[i];
      if (random <= cumulative) return conditions[i];
    }
    
    return 'Clear';
  }

  getWeatherDescription() {
    const descriptions = [
      'clear sky', 'few clouds', 'scattered clouds', 'broken clouds',
      'overcast clouds', 'light rain', 'moderate rain', 'mist', 'fog'
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  getAtmosphericStability() {
    const stabilities = ['stable', 'neutral', 'unstable'];
    const weights = [0.3, 0.4, 0.3];
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < stabilities.length; i++) {
      cumulative += weights[i];
      if (random <= cumulative) return stabilities[i];
    }
    
    return 'neutral';
  }

  getPrecipitationType(temperature) {
    if (temperature < 0) return 'snow';
    if (temperature < 2) return 'sleet';
    return 'rain';
  }

  getDispersionPotential() {
    const potentials = ['poor', 'fair', 'good', 'excellent'];
    return potentials[Math.floor(Math.random() * potentials.length)];
  }

  getPollutionRisk() {
    const risks = ['low', 'moderate', 'high'];
    return risks[Math.floor(Math.random() * risks.length)];
  }

  getActivityRecommendations() {
    const recommendations = [
      'outdoor activities recommended',
      'limit outdoor activities',
      'avoid outdoor activities',
      'indoor activities preferred'
    ];
    return recommendations[Math.floor(Math.random() * recommendations.length)];
  }

  getWindDirectionCategory(direction) {
    if (direction >= 337.5 || direction < 22.5) return 'N';
    if (direction >= 22.5 && direction < 67.5) return 'NE';
    if (direction >= 67.5 && direction < 112.5) return 'E';
    if (direction >= 112.5 && direction < 157.5) return 'SE';
    if (direction >= 157.5 && direction < 202.5) return 'S';
    if (direction >= 202.5 && direction < 247.5) return 'SW';
    if (direction >= 247.5 && direction < 292.5) return 'W';
    if (direction >= 292.5 && direction < 337.5) return 'NW';
    return 'N';
  }

  /**
   * Realiza llamada a la API meteorológica
   * @param {string} endpoint - Endpoint de la API
   * @param {Object} params - Parámetros de la consulta
   * @returns {Object} Respuesta de la API
   */
  async makeWeatherAPICall(endpoint, params) {
    if (!this.openWeatherApiKey) {
      throw new Error('OpenWeather API key not configured');
    }

    const config = {
      method: 'GET',
      url: `${this.baseUrl}${endpoint}`,
      params: {
        ...params,
        appid: this.openWeatherApiKey,
        units: 'metric'
      }
    };

    const response = await axios(config);
    return response.data;
  }
}

module.exports = new WeatherService();