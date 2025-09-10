-- Función para obtener estadísticas de datos TEMPO
CREATE OR REPLACE FUNCTION get_tempo_statistics(
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  pollutant_column TEXT
) RETURNS TABLE (
  count BIGINT,
  min DOUBLE PRECISION,
  max DOUBLE PRECISION,
  avg DOUBLE PRECISION,
  pollutant TEXT
) LANGUAGE plpgsql AS $$
BEGIN
  -- Validar columna de contaminante
  IF pollutant_column NOT IN ('no2_column_density', 'o3_column_density', 'hcho_column_density') THEN
    pollutant_column := 'no2_column_density';
  END IF;
  
  -- Determinar el nombre del contaminante
  pollutant := CASE 
    WHEN pollutant_column = 'no2_column_density' THEN 'no2'
    WHEN pollutant_column = 'o3_column_density' THEN 'o3'
    WHEN pollutant_column = 'hcho_column_density' THEN 'hcho'
    ELSE 'unknown'
  END;
  
  -- Consulta dinámica para estadísticas
  RETURN QUERY EXECUTE format(
    'SELECT 
      COUNT(%I) AS count,
      MIN(%I) AS min,
      MAX(%I) AS max,
      AVG(%I) AS avg,
      $1 AS pollutant
    FROM tempo_data
    WHERE 
      timestamp >= $2 AND 
      timestamp <= $3 AND
      %I IS NOT NULL',
    pollutant_column, pollutant_column, pollutant_column, pollutant_column, pollutant_column
  ) USING pollutant, start_date, end_date;
  
  RETURN;
END;
$$;

-- Función para obtener la región que contiene un punto
CREATE OR REPLACE FUNCTION get_region_for_point(
  point_lon DOUBLE PRECISION,
  point_lat DOUBLE PRECISION
) RETURNS TABLE (
  region_id INTEGER,
  region_name TEXT
) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY 
  SELECT 
    r.id AS region_id,
    r.name AS region_name
  FROM regions r
  WHERE ST_Contains(r.geometry, ST_SetSRID(ST_MakePoint(point_lon, point_lat), 4326))
  LIMIT 1;
  
  RETURN;
END;
$$;