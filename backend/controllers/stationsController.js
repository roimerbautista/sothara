const supabase = require('../services/supabase');

/**
 * Obtiene estaciones cercanas basadas en coordenadas geográficas
 */
exports.getNearbyStations = async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;

    // Validar parámetros
    if (!lat || !lng || !radius) {
      return res.status(400).json({ 
        error: 'Parámetros incompletos', 
        details: 'Se requieren latitud (lat), longitud (lng) y radio (radius)' 
      });
    }

    // Convertir a números
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const searchRadius = parseFloat(radius);

    // Validar que sean números válidos
    if (isNaN(latitude) || isNaN(longitude) || isNaN(searchRadius)) {
      return res.status(400).json({ 
        error: 'Parámetros inválidos', 
        details: 'Latitud, longitud y radio deben ser números válidos' 
      });
    }

    // Validar rangos
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ 
        error: 'Latitud inválida', 
        details: 'La latitud debe estar entre -90 y 90 grados' 
      });
    }

    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ 
        error: 'Longitud inválida', 
        details: 'La longitud debe estar entre -180 y 180 grados' 
      });
    }

    if (searchRadius <= 0 || searchRadius > 1000) {
      return res.status(400).json({ 
        error: 'Radio inválido', 
        details: 'El radio debe ser mayor que 0 y menor o igual a 1000 km' 
      });
    }

    // Consulta SQL para encontrar estaciones cercanas usando PostGIS
    // Convertimos el radio de km a metros para la consulta
    const radiusInMeters = searchRadius * 1000;
    
    // Usamos la función RPC personalizada para obtener estaciones cercanas
    const { data, error } = await supabase.rpc('get_nearby_stations', {
      ref_lat: latitude,
      ref_lng: longitude,
      radius_meters: radiusInMeters
    });

    if (error) {
      console.error('Error al buscar estaciones cercanas:', error);
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ 
      data,
      meta: {
        count: data.length,
        search_parameters: {
          latitude,
          longitude,
          radius_km: searchRadius
        }
      }
    });
  } catch (error) {
    console.error('Error en getNearbyStations:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Obtiene datos históricos de una estación específica
 */
exports.getStationData = async (req, res) => {
  try {
    const { id } = req.params;
    const { start_date, end_date } = req.query;
    
    if (!id) {
      return res.status(400).json({ error: 'Se requiere un ID de estación' });
    }

    // Verificar que la estación existe
    const { data: station, error: stationError } = await supabase
      .from('ground_stations')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (stationError) {
      console.error('Error al verificar estación:', stationError);
      return res.status(500).json({ error: stationError.message });
    }

    if (!station) {
      return res.status(404).json({ error: 'Estación no encontrada' });
    }

    // Construir la consulta base
    let query = supabase
      .from('ground_air_quality')
      .select('*')
      .eq('station_id', id)
      .order('timestamp', { ascending: false });

    // Aplicar filtros de fecha si se proporcionan
    if (start_date) {
      const startDate = new Date(start_date);
      if (!isNaN(startDate.getTime())) {
        query = query.gte('timestamp', startDate.toISOString());
      } else {
        return res.status(400).json({ 
          error: 'Formato de fecha inválido', 
          details: 'start_date debe ser una fecha válida' 
        });
      }
    }

    if (end_date) {
      const endDate = new Date(end_date);
      if (!isNaN(endDate.getTime())) {
        query = query.lte('timestamp', endDate.toISOString());
      } else {
        return res.status(400).json({ 
          error: 'Formato de fecha inválido', 
          details: 'end_date debe ser una fecha válida' 
        });
      }
    }

    // Ejecutar la consulta
    const { data, error } = await query;

    if (error) {
      console.error('Error al obtener datos de la estación:', error);
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ 
      data,
      meta: {
        count: data.length,
        station_id: id,
        filters: {
          start_date: start_date || null,
          end_date: end_date || null
        }
      }
    });
  } catch (error) {
    console.error('Error en getStationData:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Registra nuevas mediciones de calidad del aire para una estación
 */
exports.addStationData = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      timestamp, 
      pm25, 
      pm10, 
      no2, 
      so2, 
      co, 
      o3, 
      measurement_method 
    } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Se requiere un ID de estación' });
    }

    // Verificar que la estación existe
    const { data: station, error: stationError } = await supabase
      .from('ground_stations')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (stationError) {
      console.error('Error al verificar estación:', stationError);
      return res.status(500).json({ error: stationError.message });
    }

    if (!station) {
      return res.status(404).json({ error: 'Estación no encontrada' });
    }

    // Validar timestamp
    if (!timestamp) {
      return res.status(400).json({ 
        error: 'Datos incompletos', 
        details: 'Se requiere timestamp' 
      });
    }

    const measurementTime = new Date(timestamp);
    if (isNaN(measurementTime.getTime())) {
      return res.status(400).json({ 
        error: 'Formato de timestamp inválido', 
        details: 'El timestamp debe ser una fecha válida' 
      });
    }

    // Validar que al menos un parámetro de calidad del aire esté presente
    if (pm25 === undefined && pm10 === undefined && no2 === undefined && 
        so2 === undefined && co === undefined && o3 === undefined) {
      return res.status(400).json({ 
        error: 'Datos incompletos', 
        details: 'Se requiere al menos un parámetro de calidad del aire (pm25, pm10, no2, so2, co, o3)' 
      });
    }

    // Validar rangos de los parámetros
    const validationErrors = [];
    
    // Validar PM2.5 (μg/m³) - Típicamente 0-500
    if (pm25 !== undefined) {
      const pm25Value = parseFloat(pm25);
      if (isNaN(pm25Value) || pm25Value < 0 || pm25Value > 1000) {
        validationErrors.push('PM2.5 debe ser un número entre 0 y 1000 μg/m³');
      }
    }
    
    // Validar PM10 (μg/m³) - Típicamente 0-600
    if (pm10 !== undefined) {
      const pm10Value = parseFloat(pm10);
      if (isNaN(pm10Value) || pm10Value < 0 || pm10Value > 1000) {
        validationErrors.push('PM10 debe ser un número entre 0 y 1000 μg/m³');
      }
    }
    
    // Validar NO2 (μg/m³) - Típicamente 0-2000
    if (no2 !== undefined) {
      const no2Value = parseFloat(no2);
      if (isNaN(no2Value) || no2Value < 0 || no2Value > 2000) {
        validationErrors.push('NO2 debe ser un número entre 0 y 2000 μg/m³');
      }
    }
    
    // Validar SO2 (μg/m³) - Típicamente 0-1000
    if (so2 !== undefined) {
      const so2Value = parseFloat(so2);
      if (isNaN(so2Value) || so2Value < 0 || so2Value > 2000) {
        validationErrors.push('SO2 debe ser un número entre 0 y 2000 μg/m³');
      }
    }
    
    // Validar CO (mg/m³) - Típicamente 0-50
    if (co !== undefined) {
      const coValue = parseFloat(co);
      if (isNaN(coValue) || coValue < 0 || coValue > 100) {
        validationErrors.push('CO debe ser un número entre 0 y 100 mg/m³');
      }
    }
    
    // Validar O3 (μg/m³) - Típicamente 0-500
    if (o3 !== undefined) {
      const o3Value = parseFloat(o3);
      if (isNaN(o3Value) || o3Value < 0 || o3Value > 1000) {
        validationErrors.push('O3 debe ser un número entre 0 y 1000 μg/m³');
      }
    }

    // Si hay errores de validación, retornar error
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Datos inválidos', 
        details: validationErrors 
      });
    }

    // Calcular AQI y categoría basado en los parámetros proporcionados
    // Esto es una simplificación, en un sistema real se usaría un algoritmo más complejo
    let aqi = null;
    let aqi_category = null;
    
    // Simplificación: usar PM2.5 como base para AQI si está disponible
    if (pm25 !== undefined) {
      const pm25Value = parseFloat(pm25);
      
      // Cálculo simplificado de AQI basado en PM2.5
      if (pm25Value <= 12) {
        aqi = Math.round((50 / 12) * pm25Value);
        aqi_category = 'good';
      } else if (pm25Value <= 35.4) {
        aqi = Math.round(50 + ((100 - 51) / (35.4 - 12.1)) * (pm25Value - 12.1));
        aqi_category = 'moderate';
      } else if (pm25Value <= 55.4) {
        aqi = Math.round(100 + ((150 - 101) / (55.4 - 35.5)) * (pm25Value - 35.5));
        aqi_category = 'unhealthy_sensitive';
      } else if (pm25Value <= 150.4) {
        aqi = Math.round(150 + ((200 - 151) / (150.4 - 55.5)) * (pm25Value - 55.5));
        aqi_category = 'unhealthy';
      } else if (pm25Value <= 250.4) {
        aqi = Math.round(200 + ((300 - 201) / (250.4 - 150.5)) * (pm25Value - 150.5));
        aqi_category = 'very_unhealthy';
      } else {
        aqi = Math.round(300 + ((500 - 301) / (500.4 - 250.5)) * (pm25Value - 250.5));
        aqi_category = 'hazardous';
      }
      
      // Asegurar que AQI esté en el rango 0-500
      aqi = Math.max(0, Math.min(500, aqi));
    }

    // Crear el registro de calidad del aire
    const { data, error } = await supabase
      .from('ground_air_quality')
      .insert([
        { 
          station_id: id, 
          timestamp: measurementTime.toISOString(), 
          pm25, 
          pm10, 
          no2, 
          so2, 
          co, 
          o3, 
          aqi,
          aqi_category,
          measurement_method,
          quality_flag: 0 // 0 = datos válidos
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error al registrar datos de calidad del aire:', error);
      return res.status(500).json({ error: error.message });
    }

    // Verificar si hay valores fuera de rangos normales para generar alertas
    // Esto es una simplificación, en un sistema real se usaría un sistema más complejo
    const alertThresholds = {
      pm25: 100,
      pm10: 150,
      no2: 200,
      so2: 350,
      co: 10,
      o3: 180
    };

    const alertsToGenerate = [];
    
    if (pm25 !== undefined && parseFloat(pm25) > alertThresholds.pm25) {
      alertsToGenerate.push(`PM2.5 excede el umbral (${pm25} > ${alertThresholds.pm25})`);
    }
    
    if (pm10 !== undefined && parseFloat(pm10) > alertThresholds.pm10) {
      alertsToGenerate.push(`PM10 excede el umbral (${pm10} > ${alertThresholds.pm10})`);
    }
    
    if (no2 !== undefined && parseFloat(no2) > alertThresholds.no2) {
      alertsToGenerate.push(`NO2 excede el umbral (${no2} > ${alertThresholds.no2})`);
    }
    
    if (so2 !== undefined && parseFloat(so2) > alertThresholds.so2) {
      alertsToGenerate.push(`SO2 excede el umbral (${so2} > ${alertThresholds.so2})`);
    }
    
    if (co !== undefined && parseFloat(co) > alertThresholds.co) {
      alertsToGenerate.push(`CO excede el umbral (${co} > ${alertThresholds.co})`);
    }
    
    if (o3 !== undefined && parseFloat(o3) > alertThresholds.o3) {
      alertsToGenerate.push(`O3 excede el umbral (${o3} > ${alertThresholds.o3})`);
    }

    res.status(201).json({ 
      message: 'Datos de calidad del aire registrados con éxito', 
      data,
      alerts: alertsToGenerate.length > 0 ? alertsToGenerate : null
    });
  } catch (error) {
    console.error('Error en addStationData:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Obtiene el estado operativo de todas las estaciones
 */
exports.getStationsStatus = async (req, res) => {
  try {
    // Obtener todas las estaciones
    const { data: stations, error: stationsError } = await supabase
      .from('ground_stations')
      .select('id, station_id, name, status, updated_at');

    if (stationsError) {
      console.error('Error al obtener estaciones:', stationsError);
      return res.status(500).json({ error: stationsError.message });
    }

    // Para cada estación, obtener su última medición
    const stationsWithStatus = await Promise.all(stations.map(async (station) => {
      // Obtener la última medición
      const { data: lastMeasurement, error: measurementError } = await supabase
        .from('ground_air_quality')
        .select('timestamp, created_at')
        .eq('station_id', station.id)
        .order('timestamp', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (measurementError) {
        console.error(`Error al obtener última medición para estación ${station.id}:`, measurementError);
        return {
          ...station,
          last_measurement: null,
          response_time_ms: null,
          operational_status: 'unknown'
        };
      }

      // Calcular tiempo de respuesta (diferencia entre timestamp y created_at)
      let responseTime = null;
      if (lastMeasurement) {
        const measurementTime = new Date(lastMeasurement.timestamp);
        const createdTime = new Date(lastMeasurement.created_at);
        responseTime = createdTime.getTime() - measurementTime.getTime();
      }

      // Determinar estado operativo
      let operationalStatus = 'offline';
      
      if (station.status === 'active') {
        if (lastMeasurement) {
          const lastMeasurementTime = new Date(lastMeasurement.timestamp);
          const now = new Date();
          const hoursSinceLastMeasurement = (now.getTime() - lastMeasurementTime.getTime()) / (1000 * 60 * 60);
          
          if (hoursSinceLastMeasurement <= 1) {
            operationalStatus = 'online';
          } else if (hoursSinceLastMeasurement <= 24) {
            operationalStatus = 'delayed';
          }
        }
      } else if (station.status === 'maintenance') {
        operationalStatus = 'maintenance';
      }

      return {
        id: station.id,
        station_id: station.station_id,
        name: station.name,
        status: station.status,
        last_measurement: lastMeasurement ? lastMeasurement.timestamp : null,
        response_time_ms: responseTime,
        operational_status: operationalStatus
      };
    }));

    // Calcular estadísticas
    const totalStations = stationsWithStatus.length;
    const onlineStations = stationsWithStatus.filter(s => s.operational_status === 'online').length;
    const delayedStations = stationsWithStatus.filter(s => s.operational_status === 'delayed').length;
    const offlineStations = stationsWithStatus.filter(s => s.operational_status === 'offline').length;
    const maintenanceStations = stationsWithStatus.filter(s => s.operational_status === 'maintenance').length;

    res.status(200).json({ 
      data: stationsWithStatus,
      meta: {
        total_stations: totalStations,
        online_stations: onlineStations,
        delayed_stations: delayedStations,
        offline_stations: offlineStations,
        maintenance_stations: maintenanceStations,
        availability_rate: totalStations > 0 ? (onlineStations / totalStations) * 100 : 0
      }
    });
  } catch (error) {
    console.error('Error en getStationsStatus:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};