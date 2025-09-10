const { supabase } = require('./supabase');
const axios = require('axios');

/**
 * Servicio para gestionar datos satelitales TEMPO
 */
const tempoService = {
  /**
   * Obtiene datos TEMPO con filtros espaciales y temporales
   * @param {Object} filters - Filtros para la consulta
   * @param {Object} filters.spatial - Filtros espaciales (bbox o radio)
   * @param {Array} filters.spatial.bbox - Bounding box [min_lon, min_lat, max_lon, max_lat]
   * @param {Object} filters.spatial.radius - Radio de búsqueda {lon, lat, distance_km}
   * @param {Object} filters.temporal - Filtros temporales
   * @param {Date} filters.temporal.start_date - Fecha de inicio
   * @param {Date} filters.temporal.end_date - Fecha de fin
   * @param {Object} pagination - Opciones de paginación
   * @param {number} pagination.page - Número de página
   * @param {number} pagination.limit - Límite de resultados por página
   * @returns {Promise<Object>} - Datos TEMPO y metadatos de paginación
   */
  async getTempoData(filters = {}, pagination = { page: 1, limit: 20 }) {
    try {
      let query = supabase.from('tempo_data').select('*');

      // Aplicar filtros espaciales si existen
      if (filters.spatial) {
        if (filters.spatial.bbox) {
          const [min_lon, min_lat, max_lon, max_lat] = filters.spatial.bbox;
          query = query.filter(
            'location',
            'st_within',
            `ST_MakeEnvelope(${min_lon}, ${min_lat}, ${max_lon}, ${max_lat}, 4326)`
          );
        } else if (filters.spatial.radius) {
          const { lon, lat, distance_km } = filters.spatial.radius;
          query = query.filter(
            'location',
            'st_dwithin',
            `ST_SetSRID(ST_Point(${lon}, ${lat}), 4326)`,
            distance_km * 1000 // Convertir km a metros
          );
        }
      }

      // Aplicar filtros temporales si existen
      if (filters.temporal) {
        if (filters.temporal.start_date) {
          query = query.gte('timestamp', filters.temporal.start_date.toISOString());
        }
        if (filters.temporal.end_date) {
          query = query.lte('timestamp', filters.temporal.end_date.toISOString());
        }
      }

      // Aplicar paginación
      const { page, limit } = pagination;
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      
      // Ejecutar consulta con paginación
      const { data, error, count } = await query
        .range(from, to)
        .order('timestamp', { ascending: false })
        .select('*', { count: 'exact' });

      if (error) throw error;

      return {
        data,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    } catch (error) {
      console.error('Error al obtener datos TEMPO:', error);
      throw error;
    }
  },

  /**
   * Obtiene los datos TEMPO más recientes
   * @param {number} limit - Número máximo de registros a devolver
   * @returns {Promise<Array>} - Datos TEMPO más recientes
   */
  async getLatestTempoData(limit = 10) {
    try {
      const { data, error } = await supabase
        .from('tempo_data')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error al obtener datos TEMPO recientes:', error);
      throw error;
    }
  },

  /**
   * Inserta nuevos datos TEMPO
   * @param {Object|Array} tempoData - Datos TEMPO a insertar
   * @returns {Promise<Object>} - Resultado de la inserción
   */
  async insertTempoData(tempoData) {
    try {
      const { data, error } = await supabase
        .from('tempo_data')
        .insert(tempoData)
        .select();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error al insertar datos TEMPO:', error);
      throw error;
    }
  },

  /**
   * Obtiene estadísticas de datos TEMPO
   * @param {Object} filters - Filtros para las estadísticas
   * @returns {Promise<Object>} - Estadísticas calculadas
   */
  async getTempoStatistics(filters = {}) {
    try {
      // Construir consulta base
      let query = supabase.from('tempo_data');

      // Aplicar filtros si existen (similar a getTempoData)
      if (filters.spatial) {
        // Aplicar filtros espaciales (código similar a getTempoData)
      }

      if (filters.temporal) {
        // Aplicar filtros temporales (código similar a getTempoData)
      }

      // Obtener estadísticas usando funciones de agregación de PostgreSQL
      const { data, error } = await query
        .select(`
          avg(no2) as avg_no2,
          max(no2) as max_no2,
          min(no2) as min_no2,
          avg(formaldehyde) as avg_formaldehyde,
          max(formaldehyde) as max_formaldehyde,
          min(formaldehyde) as min_formaldehyde,
          avg(ozone) as avg_ozone,
          max(ozone) as max_ozone,
          min(ozone) as min_ozone,
          count(*) as total_records
        `);

      if (error) throw error;
      return data[0]; // Devolver el primer objeto que contiene todas las estadísticas
    } catch (error) {
      console.error('Error al obtener estadísticas TEMPO:', error);
      throw error;
    }
  },

  /**
   * Valida datos TEMPO antes de insertarlos
   * @param {Object|Array} tempoData - Datos TEMPO a validar
   * @returns {Object} - Resultado de la validación {isValid, errors}
   */
  validateTempoData(tempoData) {
    const errors = [];
    const dataArray = Array.isArray(tempoData) ? tempoData : [tempoData];

    for (let i = 0; i < dataArray.length; i++) {
      const item = dataArray[i];
      const itemErrors = [];

      // Validar campos requeridos
      if (!item.location) itemErrors.push('El campo location es requerido');
      if (!item.timestamp) itemErrors.push('El campo timestamp es requerido');
      
      // Validar tipos de datos
      if (item.no2 !== undefined && typeof item.no2 !== 'number') {
        itemErrors.push('El campo no2 debe ser un número');
      }
      if (item.formaldehyde !== undefined && typeof item.formaldehyde !== 'number') {
        itemErrors.push('El campo formaldehyde debe ser un número');
      }
      if (item.ozone !== undefined && typeof item.ozone !== 'number') {
        itemErrors.push('El campo ozone debe ser un número');
      }
      
      // Validar rangos de valores (según especificaciones de TEMPO)
      if (item.no2 !== undefined && (item.no2 < 0 || item.no2 > 1000)) {
        itemErrors.push('El valor de no2 está fuera de rango');
      }
      if (item.formaldehyde !== undefined && (item.formaldehyde < 0 || item.formaldehyde > 100)) {
        itemErrors.push('El valor de formaldehyde está fuera de rango');
      }
      if (item.ozone !== undefined && (item.ozone < 0 || item.ozone > 500)) {
        itemErrors.push('El valor de ozone está fuera de rango');
      }

      if (itemErrors.length > 0) {
        errors.push({ index: i, errors: itemErrors });
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
,

  /**
   * Obtiene datos directamente de la API de NASA TEMPO
   * @param {Object} params - Parámetros para la consulta a la API
   * @param {Object} params.spatial - Filtros espaciales (bbox)
   * @param {Object} params.temporal - Filtros temporales (start_date, end_date)
   * @returns {Promise<Object>} - Datos obtenidos de la API de NASA TEMPO
   */
  async fetchFromNasaApi(params = {}) {
    try {
      const apiKey = process.env.TEMPO_API_KEY;
      
      if (!apiKey) {
        throw new Error('API key de NASA TEMPO no configurada');
      }
      
      // Construir URL base de la API de NASA TEMPO
      const baseUrl = 'https://api.nasa.gov/tempo/data';
      
      // Construir parámetros de consulta
      const queryParams = new URLSearchParams();
      queryParams.append('api_key', apiKey);
      
      // Añadir parámetros espaciales si existen
      if (params.spatial && params.spatial.bbox) {
        const [min_lon, min_lat, max_lon, max_lat] = params.spatial.bbox;
        queryParams.append('bbox', `${min_lon},${min_lat},${max_lon},${max_lat}`);
      }
      
      // Añadir parámetros temporales si existen
      if (params.temporal) {
        if (params.temporal.start_date) {
          queryParams.append('start_date', params.temporal.start_date.toISOString().split('T')[0]);
        }
        if (params.temporal.end_date) {
          queryParams.append('end_date', params.temporal.end_date.toISOString().split('T')[0]);
        }
      }
      
      // Realizar petición a la API
      const response = await axios.get(`${baseUrl}?${queryParams.toString()}`);
      
      return response.data;
    } catch (error) {
      console.error('Error al obtener datos de la API de NASA TEMPO:', error);
      throw error;
    }
  },
  
  /**
   * Sincroniza datos de la API de NASA TEMPO con la base de datos local
   * @param {Object} params - Parámetros para la sincronización
   * @returns {Promise<Object>} - Resultado de la sincronización
   */
  async syncTempoData(params = {}) {
    try {
      // Obtener datos de la API de NASA
      const nasaData = await this.fetchFromNasaApi(params);
      
      // Transformar datos al formato esperado por nuestra base de datos
      const transformedData = nasaData.results.map(item => ({
        location: `POINT(${item.longitude} ${item.latitude})`,
        timestamp: new Date(item.timestamp).toISOString(),
        no2: item.no2,
        formaldehyde: item.formaldehyde,
        ozone: item.ozone,
        source: 'NASA_TEMPO_API',
        raw_data: item
      }));
      
      // Validar datos antes de insertar
      const validation = this.validateTempoData(transformedData);
      if (!validation.isValid) {
        throw new Error('Datos inválidos recibidos de la API de NASA');
      }
      
      // Insertar datos en la base de datos
      const result = await this.insertTempoData(transformedData);
      
      return {
        syncedRecords: result.length,
        timestamp: new Date().toISOString(),
        success: true
      };
    } catch (error) {
      console.error('Error al sincronizar datos con la API de NASA TEMPO:', error);
      return {
        syncedRecords: 0,
        timestamp: new Date().toISOString(),
        success: false,
        error: error.message
      };
    }
  }
};

module.exports = tempoService;