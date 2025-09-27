const supabase = require('../services/supabase');

/**
 * Obtiene todas las estaciones terrestres
 */
exports.getAllGroundStations = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('ground_stations')
      .select('*');

    if (error) {
      console.error('Error al obtener estaciones terrestres:', error);
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ data });
  } catch (error) {
    console.error('Error en getAllGroundStations:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Obtiene una estación terrestre por su ID
 */
exports.getGroundStationById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'Se requiere un ID de estación' });
    }

    const { data, error } = await supabase
      .from('ground_stations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Estación no encontrada' });
      }
      console.error('Error al obtener estación terrestre:', error);
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ data });
  } catch (error) {
    console.error('Error en getGroundStationById:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Crea una nueva estación terrestre
 */
exports.createGroundStation = async (req, res) => {
  try {
    const { 
      station_id, 
      name, 
      agency, 
      location, 
      elevation, 
      station_type, 
      status, 
      metadata, 
      region_id 
    } = req.body;

    // Validación básica de datos
    if (!station_id || !name || !location) {
      return res.status(400).json({ 
        error: 'Datos incompletos', 
        details: 'Se requieren station_id, name y location' 
      });
    }

    // Validar que station_type sea uno de los valores permitidos
    const validStationTypes = ['urban', 'suburban', 'rural', 'industrial', 'background'];
    if (station_type && !validStationTypes.includes(station_type)) {
      return res.status(400).json({ 
        error: 'Valor inválido para station_type', 
        details: `Debe ser uno de: ${validStationTypes.join(', ')}` 
      });
    }

    // Validar que status sea uno de los valores permitidos
    const validStatusValues = ['active', 'inactive', 'maintenance'];
    if (status && !validStatusValues.includes(status)) {
      return res.status(400).json({ 
        error: 'Valor inválido para status', 
        details: `Debe ser uno de: ${validStatusValues.join(', ')}` 
      });
    }

    // Verificar si ya existe una estación con el mismo station_id
    const { data: existingStation, error: checkError } = await supabase
      .from('ground_stations')
      .select('id')
      .eq('station_id', station_id)
      .maybeSingle();

    if (checkError) {
      console.error('Error al verificar estación existente:', checkError);
      return res.status(500).json({ error: checkError.message });
    }

    if (existingStation) {
      return res.status(409).json({ 
        error: 'Conflicto', 
        details: `Ya existe una estación con station_id: ${station_id}` 
      });
    }

    // Crear la nueva estación
    const { data, error } = await supabase
      .from('ground_stations')
      .insert([
        { 
          station_id, 
          name, 
          agency, 
          location, 
          elevation, 
          station_type, 
          status: status || 'active', // Valor por defecto si no se proporciona
          metadata, 
          region_id 
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error al crear estación terrestre:', error);
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json({ 
      message: 'Estación terrestre creada con éxito', 
      data 
    });
  } catch (error) {
    console.error('Error en createGroundStation:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Actualiza una estación terrestre existente
 */
exports.updateGroundStation = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      station_id, 
      name, 
      agency, 
      location, 
      elevation, 
      station_type, 
      status, 
      metadata, 
      region_id 
    } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Se requiere un ID de estación' });
    }

    // Verificar que la estación existe
    const { data: existingStation, error: checkError } = await supabase
      .from('ground_stations')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (checkError) {
      console.error('Error al verificar estación existente:', checkError);
      return res.status(500).json({ error: checkError.message });
    }

    if (!existingStation) {
      return res.status(404).json({ error: 'Estación no encontrada' });
    }

    // Validar que station_type sea uno de los valores permitidos
    const validStationTypes = ['urban', 'suburban', 'rural', 'industrial', 'background'];
    if (station_type && !validStationTypes.includes(station_type)) {
      return res.status(400).json({ 
        error: 'Valor inválido para station_type', 
        details: `Debe ser uno de: ${validStationTypes.join(', ')}` 
      });
    }

    // Validar que status sea uno de los valores permitidos
    const validStatusValues = ['active', 'inactive', 'maintenance'];
    if (status && !validStatusValues.includes(status)) {
      return res.status(400).json({ 
        error: 'Valor inválido para status', 
        details: `Debe ser uno de: ${validStatusValues.join(', ')}` 
      });
    }

    // Si se está actualizando station_id, verificar que no exista otro con ese ID
    if (station_id) {
      const { data: stationWithSameId, error: idCheckError } = await supabase
        .from('ground_stations')
        .select('id')
        .eq('station_id', station_id)
        .neq('id', id) // Excluir la estación actual
        .maybeSingle();

      if (idCheckError) {
        console.error('Error al verificar station_id:', idCheckError);
        return res.status(500).json({ error: idCheckError.message });
      }

      if (stationWithSameId) {
        return res.status(409).json({ 
          error: 'Conflicto', 
          details: `Ya existe otra estación con station_id: ${station_id}` 
        });
      }
    }

    // Preparar objeto con los campos a actualizar
    const updateData = {};
    if (station_id !== undefined) updateData.station_id = station_id;
    if (name !== undefined) updateData.name = name;
    if (agency !== undefined) updateData.agency = agency;
    if (location !== undefined) updateData.location = location;
    if (elevation !== undefined) updateData.elevation = elevation;
    if (station_type !== undefined) updateData.station_type = station_type;
    if (status !== undefined) updateData.status = status;
    if (metadata !== undefined) updateData.metadata = metadata;
    if (region_id !== undefined) updateData.region_id = region_id;
    
    // Añadir timestamp de actualización
    updateData.updated_at = new Date().toISOString();

    // Actualizar la estación
    const { data, error } = await supabase
      .from('ground_stations')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar estación terrestre:', error);
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ 
      message: 'Estación terrestre actualizada con éxito', 
      data 
    });
  } catch (error) {
    console.error('Error en updateGroundStation:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};

/**
 * Elimina una estación terrestre
 */
exports.deleteGroundStation = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'Se requiere un ID de estación' });
    }

    // Verificar que la estación existe
    const { data: existingStation, error: checkError } = await supabase
      .from('ground_stations')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (checkError) {
      console.error('Error al verificar estación existente:', checkError);
      return res.status(500).json({ error: checkError.message });
    }

    if (!existingStation) {
      return res.status(404).json({ error: 'Estación no encontrada' });
    }

    // Eliminar la estación
    const { error } = await supabase
      .from('ground_stations')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error al eliminar estación terrestre:', error);
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ 
      message: 'Estación terrestre eliminada con éxito'
    });
  } catch (error) {
    console.error('Error en deleteGroundStation:', error);
    res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
};