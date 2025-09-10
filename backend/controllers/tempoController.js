const supabase = require('../services/supabase');

/**
 * Obtener datos TEMPO con filtros espaciales y temporales
 * @param {Object} req - Objeto de solicitud Express
 * @param {Object} res - Objeto de respuesta Express
 */
const getTempoData = async (req, res) => {
  try {
    const { 
      start_date, 
      end_date, 
      bbox, // [min_lon, min_lat, max_lon, max_lat]
      radius, // {lon, lat, distance_km}
      page = 1,
      limit = 100,
      pollutant // opcional: 'no2', 'o3', 'hcho'
    } = req.query;

    // Iniciar consulta
    let query = supabase.from('tempo_data').select('*');

    // Aplicar filtros temporales
    if (start_date) {
      query = query.gte('timestamp', start_date);
    }
    if (end_date) {
      query = query.lte('timestamp', end_date);
    }

    // Aplicar filtros espaciales
    if (bbox) {
      const [min_lon, min_lat, max_lon, max_lat] = bbox.split(',').map(Number);
      query = query.gte('longitude', min_lon)
                   .lte('longitude', max_lon)
                   .gte('latitude', min_lat)
                   .lte('latitude', max_lat);
    } else if (radius) {
      const { lon, lat, distance_km } = JSON.parse(radius);
      // Usar función PostGIS para filtrar por radio
      query = query.filter(
        `ST_DWithin(ST_MakePoint(longitude, latitude)::geography, ST_MakePoint(${lon}, ${lat})::geography, ${distance_km * 1000})`
      );
    }

    // Filtrar por contaminante específico si se proporciona
    if (pollutant) {
      if (pollutant === 'no2') {
        query = query.not('no2_column_density', 'is', null);
      } else if (pollutant === 'o3') {
        query = query.not('o3_column_density', 'is', null);
      } else if (pollutant === 'hcho') {
        query = query.not('hcho_column_density', 'is', null);
      }
    }

    // Aplicar paginación
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    // Ejecutar consulta
    const { data, error, count } = await query;

    if (error) {
      console.error('Error al consultar datos TEMPO:', error);
      return res.status(500).json({ error: 'Error al consultar datos TEMPO', details: error.message });
    }

    // Obtener el conteo total para la paginación
    const { count: totalCount, error: countError } = await supabase
      .from('tempo_data')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('Error al obtener conteo total:', countError);
    }

    return res.status(200).json({
      data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount || 'unknown'
      }
    });
  } catch (error) {
    console.error('Error en getTempoData:', error);
    return res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Obtener los datos TEMPO más recientes
 * @param {Object} req - Objeto de solicitud Express
 * @param {Object} res - Objeto de respuesta Express
 */
const getLatestTempoData = async (req, res) => {
  try {
    const { 
      hours = 24, // Últimas X horas
      bbox, // [min_lon, min_lat, max_lon, max_lat]
      radius, // {lon, lat, distance_km}
      limit = 100
    } = req.query;

    // Calcular la fecha límite
    const limitDate = new Date();
    limitDate.setHours(limitDate.getHours() - parseInt(hours));

    // Iniciar consulta
    let query = supabase
      .from('tempo_data')
      .select('*')
      .gte('timestamp', limitDate.toISOString())
      .order('timestamp', { ascending: false })
      .limit(limit);

    // Aplicar filtros espaciales
    if (bbox) {
      const [min_lon, min_lat, max_lon, max_lat] = bbox.split(',').map(Number);
      query = query.gte('longitude', min_lon)
                   .lte('longitude', max_lon)
                   .gte('latitude', min_lat)
                   .lte('latitude', max_lat);
    } else if (radius) {
      const { lon, lat, distance_km } = JSON.parse(radius);
      // Usar función PostGIS para filtrar por radio
      query = query.filter(
        `ST_DWithin(ST_MakePoint(longitude, latitude)::geography, ST_MakePoint(${lon}, ${lat})::geography, ${distance_km * 1000})`
      );
    }

    // Ejecutar consulta
    const { data, error } = await query;

    if (error) {
      console.error('Error al consultar datos TEMPO recientes:', error);
      return res.status(500).json({ error: 'Error al consultar datos TEMPO recientes', details: error.message });
    }

    return res.status(200).json({ data });
  } catch (error) {
    console.error('Error en getLatestTempoData:', error);
    return res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Insertar nuevos datos TEMPO
 * @param {Object} req - Objeto de solicitud Express
 * @param {Object} res - Objeto de respuesta Express
 */
const insertTempoData = async (req, res) => {
  try {
    const tempoData = req.body;

    // Validar datos requeridos
    if (!Array.isArray(tempoData)) {
      return res.status(400).json({ error: 'Se espera un array de datos TEMPO' });
    }

    // Validar cada registro
    for (const record of tempoData) {
      if (!record.timestamp || !record.latitude || !record.longitude) {
        return res.status(400).json({ 
          error: 'Datos incompletos', 
          details: 'Cada registro debe tener timestamp, latitude y longitude' 
        });
      }

      // Validar al menos un contaminante
      if (!record.no2_column_density && !record.o3_column_density && !record.hcho_column_density) {
        return res.status(400).json({ 
          error: 'Datos incompletos', 
          details: 'Cada registro debe tener al menos un contaminante (NO2, O3 o HCHO)' 
        });
      }
    }

    // Insertar datos
    const { data, error } = await supabase
      .from('tempo_data')
      .insert(tempoData);

    if (error) {
      console.error('Error al insertar datos TEMPO:', error);
      return res.status(500).json({ error: 'Error al insertar datos TEMPO', details: error.message });
    }

    return res.status(201).json({ 
      message: `${tempoData.length} registros insertados correctamente`,
      data
    });
  } catch (error) {
    console.error('Error en insertTempoData:', error);
    return res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Obtener estadísticas de datos TEMPO
 * @param {Object} req - Objeto de solicitud Express
 * @param {Object} res - Objeto de respuesta Express
 */
const getTempoStatistics = async (req, res) => {
  try {
    const { 
      start_date, 
      end_date, 
      bbox, // [min_lon, min_lat, max_lon, max_lat]
      pollutant = 'no2' // 'no2', 'o3', 'hcho'
    } = req.query;

    // Validar fechas
    if (!start_date || !end_date) {
      return res.status(400).json({ error: 'Se requieren fechas de inicio y fin' });
    }

    // Determinar la columna de contaminante
    let pollutantColumn;
    switch (pollutant) {
      case 'no2':
        pollutantColumn = 'no2_column_density';
        break;
      case 'o3':
        pollutantColumn = 'o3_column_density';
        break;
      case 'hcho':
        pollutantColumn = 'hcho_column_density';
        break;
      default:
        pollutantColumn = 'no2_column_density';
    }

    // Construir consulta para estadísticas
    let query = supabase.rpc('get_tempo_statistics', { 
      start_date, 
      end_date,
      pollutant_column: pollutantColumn
    });

    // Aplicar filtro espacial si existe
    if (bbox) {
      const [min_lon, min_lat, max_lon, max_lat] = bbox.split(',').map(Number);
      query = query.gte('longitude', min_lon)
                   .lte('longitude', max_lon)
                   .gte('latitude', min_lat)
                   .lte('latitude', max_lat);
    }

    // Ejecutar consulta
    const { data, error } = await query;

    if (error) {
      console.error('Error al obtener estadísticas TEMPO:', error);
      return res.status(500).json({ error: 'Error al obtener estadísticas', details: error.message });
    }

    // Si no hay función RPC, hacer cálculos manualmente
    if (!data) {
      // Consulta alternativa para estadísticas
      const { data: rawData, error: rawError } = await supabase
        .from('tempo_data')
        .select(`timestamp, latitude, longitude, ${pollutantColumn}`)
        .gte('timestamp', start_date)
        .lte('timestamp', end_date)
        .not(pollutantColumn, 'is', null);

      if (rawError) {
        console.error('Error al obtener datos para estadísticas:', rawError);
        return res.status(500).json({ error: 'Error al obtener datos para estadísticas', details: rawError.message });
      }

      // Calcular estadísticas manualmente
      const values = rawData.map(item => item[pollutantColumn]).filter(val => val !== null);
      const statistics = {
        count: values.length,
        min: Math.min(...values),
        max: Math.max(...values),
        avg: values.reduce((sum, val) => sum + val, 0) / values.length,
        pollutant
      };

      return res.status(200).json({ statistics });
    }

    return res.status(200).json({ statistics: data });
  } catch (error) {
    console.error('Error en getTempoStatistics:', error);
    return res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

module.exports = {
  getTempoData,
  getLatestTempoData,
  insertTempoData,
  getTempoStatistics
};