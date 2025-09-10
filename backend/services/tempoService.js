const axios = require('axios');
const supabase = require('./supabase');

/**
 * Servicio para manejar la integración con la API de NASA para datos TEMPO
 */
class TempoService {
  constructor() {
    // Cargar configuración desde variables de entorno o base de datos
    this.loadConfig();
  }

  /**
   * Carga la configuración de la API TEMPO desde la base de datos
   */
  async loadConfig() {
    try {
      const { data, error } = await supabase
        .from('system_config')
        .select('config_value')
        .eq('config_key', 'tempo_api_settings')
        .single();

      if (error) {
        console.error('Error al cargar configuración TEMPO:', error);
        // Usar valores predeterminados
        this.apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
        this.baseUrl = process.env.TEMPO_API_URL || 'https://api.nasa.gov/tempo/v1';
        this.requestLimit = 1000; // Límite por hora
      } else if (data) {
        const config = JSON.parse(data.config_value);
        this.apiKey = config.api_key || process.env.NASA_API_KEY || 'DEMO_KEY';
        this.baseUrl = config.base_url || process.env.TEMPO_API_URL || 'https://api.nasa.gov/tempo/v1';
        this.requestLimit = config.request_limit || 1000;
      }
    } catch (error) {
      console.error('Error al parsear configuración TEMPO:', error);
      // Usar valores predeterminados
      this.apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
      this.baseUrl = process.env.TEMPO_API_URL || 'https://api.nasa.gov/tempo/v1';
      this.requestLimit = 1000; // Límite por hora
    }
  }

  /**
   * Obtiene datos TEMPO de la API de NASA
   * @param {Object} params - Parámetros de consulta
   * @returns {Promise<Object>} - Datos TEMPO
   */
  async fetchTempoData(params) {
    try {
      const response = await axios.get(`${this.baseUrl}/data`, {
        params: {
          ...params,
          api_key: this.apiKey
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error al obtener datos TEMPO de NASA:', error.response?.data || error.message);
      throw new Error(`Error al obtener datos TEMPO: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Transforma datos de la API de NASA al formato de nuestra base de datos
   * @param {Array} nasaData - Datos de la API de NASA
   * @returns {Array} - Datos transformados
   */
  transformTempoData(nasaData) {
    if (!nasaData || !Array.isArray(nasaData)) {
      throw new Error('Formato de datos NASA inválido');
    }

    return nasaData.map(item => ({
      timestamp: item.time || new Date().toISOString(),
      latitude: item.lat,
      longitude: item.lon,
      no2_column_density: item.no2_column_density,
      o3_column_density: item.o3_column_density,
      hcho_column_density: item.hcho_column_density,
      quality_flag: item.quality_flag || 0,
      solar_zenith_angle: item.solar_zenith_angle,
      viewing_zenith_angle: item.viewing_zenith_angle,
      data_source: 'NASA TEMPO API',
      region_id: this.determineRegionId(item.lat, item.lon)
    }));
  }

  /**
   * Determina el ID de región basado en coordenadas
   * @param {Number} lat - Latitud
   * @param {Number} lon - Longitud
   * @returns {Number|null} - ID de región o null
   */
  async determineRegionId(lat, lon) {
    try {
      // Consultar región que contiene el punto
      const { data, error } = await supabase.rpc('get_region_for_point', {
        point_lon: lon,
        point_lat: lat
      });

      if (error || !data) {
        console.warn(`No se encontró región para coordenadas (${lat}, ${lon})`);
        return null;
      }

      return data.region_id;
    } catch (error) {
      console.error('Error al determinar región:', error);
      return null;
    }
  }

  /**
   * Sincroniza datos recientes de TEMPO desde la API de NASA
   * @param {Object} options - Opciones de sincronización
   * @returns {Promise<Object>} - Resultado de la sincronización
   */
  async syncRecentData(options = {}) {
    try {
      const { hours = 24, bbox } = options;

      // Obtener datos de la API de NASA
      const nasaData = await this.fetchTempoData({
        hours,
        bbox,
        format: 'json'
      });

      // Transformar datos
      const transformedData = this.transformTempoData(nasaData.results || []);

      // Insertar en base de datos
      const { data, error } = await supabase
        .from('tempo_data')
        .insert(transformedData);

      if (error) {
        console.error('Error al insertar datos TEMPO:', error);
        throw new Error(`Error al insertar datos: ${error.message}`);
      }

      return {
        success: true,
        inserted: transformedData.length,
        data
      };
    } catch (error) {
      console.error('Error en sincronización de datos TEMPO:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new TempoService();