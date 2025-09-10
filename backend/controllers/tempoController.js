const tempoService = require('../services/tempoService');

/**
 * Controlador para gestionar endpoints de datos satelitales TEMPO
 */
const tempoController = {
  /**
   * Sincroniza datos con la API de NASA TEMPO
   * @param {Object} req - Objeto de solicitud Express
   * @param {Object} res - Objeto de respuesta Express
   */
  async syncWithNasaApi(req, res) {
    try {
      // Extraer parámetros de consulta
      const { 
        min_lon, min_lat, max_lon, max_lat, // Para bbox
        start_date, end_date // Para filtros temporales
      } = req.query;

      // Construir objeto de parámetros
      const params = {};

      // Configurar filtros espaciales
      if (min_lon && min_lat && max_lon && max_lat) {
        params.spatial = {
          bbox: [parseFloat(min_lon), parseFloat(min_lat), parseFloat(max_lon), parseFloat(max_lat)]
        };
      }

      // Configurar filtros temporales
      if (start_date || end_date) {
        params.temporal = {};
        if (start_date) params.temporal.start_date = new Date(start_date);
        if (end_date) params.temporal.end_date = new Date(end_date);
      }

      // Sincronizar datos con la API de NASA
      const result = await tempoService.syncTempoData(params);
      
      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(500).json(result);
      }
    } catch (error) {
      console.error('Error en syncWithNasaApi:', error);
      res.status(500).json({ error: 'Error al sincronizar con la API de NASA TEMPO', details: error.message });
    }
  },

  /**
   * Obtiene datos TEMPO con filtros espaciales y temporales
   * @param {Object} req - Objeto de solicitud Express
   * @param {Object} res - Objeto de respuesta Express
   */
  async getTempoData(req, res) {
    try {
      // Extraer parámetros de consulta
      const { 
        min_lon, min_lat, max_lon, max_lat, // Para bbox
        lon, lat, distance, // Para radio
        start_date, end_date, // Para filtros temporales
        page = 1, 
        limit = 20 
      } = req.query;

      // Construir objeto de filtros
      const filters = {};

      // Configurar filtros espaciales
      if (min_lon && min_lat && max_lon && max_lat) {
        filters.spatial = {
          bbox: [parseFloat(min_lon), parseFloat(min_lat), parseFloat(max_lon), parseFloat(max_lat)]
        };
      } else if (lon && lat && distance) {
        filters.spatial = {
          radius: {
            lon: parseFloat(lon),
            lat: parseFloat(lat),
            distance_km: parseFloat(distance)
          }
        };
      }

      // Configurar filtros temporales
      if (start_date || end_date) {
        filters.temporal = {};
        if (start_date) filters.temporal.start_date = new Date(start_date);
        if (end_date) filters.temporal.end_date = new Date(end_date);
      }

      // Configurar paginación
      const pagination = {
        page: parseInt(page),
        limit: parseInt(limit)
      };

      // Obtener datos usando el servicio
      const result = await tempoService.getTempoData(filters, pagination);
      res.json(result);
    } catch (error) {
      console.error('Error en getTempoData:', error);
      res.status(500).json({ error: 'Error al obtener datos TEMPO', details: error.message });
    }
  },

  /**
   * Obtiene los datos TEMPO más recientes
   * @param {Object} req - Objeto de solicitud Express
   * @param {Object} res - Objeto de respuesta Express
   */
  async getLatestTempoData(req, res) {
    try {
      const { limit = 10 } = req.query;
      const data = await tempoService.getLatestTempoData(parseInt(limit));
      res.json(data);
    } catch (error) {
      console.error('Error en getLatestTempoData:', error);
      res.status(500).json({ error: 'Error al obtener datos TEMPO recientes', details: error.message });
    }
  },

  /**
   * Inserta nuevos datos TEMPO
   * @param {Object} req - Objeto de solicitud Express
   * @param {Object} res - Objeto de respuesta Express
   */
  async insertTempoData(req, res) {
    try {
      const tempoData = req.body;
      
      // Validar datos antes de insertar
      const validation = tempoService.validateTempoData(tempoData);
      if (!validation.isValid) {
        return res.status(400).json({ 
          error: 'Datos TEMPO inválidos', 
          validationErrors: validation.errors 
        });
      }
      
      // Insertar datos validados
      const result = await tempoService.insertTempoData(tempoData);
      res.status(201).json(result);
    } catch (error) {
      console.error('Error en insertTempoData:', error);
      res.status(500).json({ error: 'Error al insertar datos TEMPO', details: error.message });
    }
  },

  /**
   * Obtiene estadísticas de datos TEMPO
   * @param {Object} req - Objeto de solicitud Express
   * @param {Object} res - Objeto de respuesta Express
   */
  async getTempoStatistics(req, res) {
    try {
      // Extraer parámetros de consulta (similar a getTempoData)
      const { 
        min_lon, min_lat, max_lon, max_lat,
        lon, lat, distance,
        start_date, end_date
      } = req.query;

      // Construir objeto de filtros (similar a getTempoData)
      const filters = {};

      // Configurar filtros espaciales
      if (min_lon && min_lat && max_lon && max_lat) {
        filters.spatial = {
          bbox: [parseFloat(min_lon), parseFloat(min_lat), parseFloat(max_lon), parseFloat(max_lat)]
        };
      } else if (lon && lat && distance) {
        filters.spatial = {
          radius: {
            lon: parseFloat(lon),
            lat: parseFloat(lat),
            distance_km: parseFloat(distance)
          }
        };
      }

      // Configurar filtros temporales
      if (start_date || end_date) {
        filters.temporal = {};
        if (start_date) filters.temporal.start_date = new Date(start_date);
        if (end_date) filters.temporal.end_date = new Date(end_date);
      }

      // Obtener estadísticas usando el servicio
      const statistics = await tempoService.getTempoStatistics(filters);
      res.json(statistics);
    } catch (error) {
      console.error('Error en getTempoStatistics:', error);
      res.status(500).json({ error: 'Error al obtener estadísticas TEMPO', details: error.message });
    }
  }
};

module.exports = tempoController;