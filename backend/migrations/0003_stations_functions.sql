-- Migración para funciones relacionadas con estaciones terrestres

-- Función para obtener estaciones cercanas basadas en coordenadas geográficas
CREATE OR REPLACE FUNCTION get_nearby_stations(
  ref_lat DOUBLE PRECISION,
  ref_lng DOUBLE PRECISION,
  radius_meters DOUBLE PRECISION
) RETURNS SETOF ground_stations AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM ground_stations
  WHERE ST_DWithin(
    location,
    ST_SetSRID(ST_MakePoint(ref_lng, ref_lat), 4326)::geography,
    radius_meters
  )
  ORDER BY ST_Distance(
    location,
    ST_SetSRID(ST_MakePoint(ref_lng, ref_lat), 4326)::geography
  );
END;
$$ LANGUAGE plpgsql;

-- Función para validar datos de calidad del aire
CREATE OR REPLACE FUNCTION validate_air_quality_data(
  p_pm25 REAL,
  p_pm10 REAL,
  p_no2 REAL,
  p_so2 REAL,
  p_co REAL,
  p_o3 REAL
) RETURNS TABLE (
  is_valid BOOLEAN,
  validation_errors TEXT[]
) AS $$
DECLARE
  v_errors TEXT[] := '{}';
  v_is_valid BOOLEAN := TRUE;
BEGIN
  -- Validar PM2.5 (μg/m³) - Típicamente 0-500
  IF p_pm25 IS NOT NULL THEN
    IF p_pm25 < 0 OR p_pm25 > 1000 THEN
      v_errors := array_append(v_errors, 'PM2.5 debe estar entre 0 y 1000 μg/m³');
      v_is_valid := FALSE;
    END IF;
  END IF;
  
  -- Validar PM10 (μg/m³) - Típicamente 0-600
  IF p_pm10 IS NOT NULL THEN
    IF p_pm10 < 0 OR p_pm10 > 1000 THEN
      v_errors := array_append(v_errors, 'PM10 debe estar entre 0 y 1000 μg/m³');
      v_is_valid := FALSE;
    END IF;
  END IF;
  
  -- Validar NO2 (μg/m³) - Típicamente 0-2000
  IF p_no2 IS NOT NULL THEN
    IF p_no2 < 0 OR p_no2 > 2000 THEN
      v_errors := array_append(v_errors, 'NO2 debe estar entre 0 y 2000 μg/m³');
      v_is_valid := FALSE;
    END IF;
  END IF;
  
  -- Validar SO2 (μg/m³) - Típicamente 0-1000
  IF p_so2 IS NOT NULL THEN
    IF p_so2 < 0 OR p_so2 > 2000 THEN
      v_errors := array_append(v_errors, 'SO2 debe estar entre 0 y 2000 μg/m³');
      v_is_valid := FALSE;
    END IF;
  END IF;
  
  -- Validar CO (mg/m³) - Típicamente 0-50
  IF p_co IS NOT NULL THEN
    IF p_co < 0 OR p_co > 100 THEN
      v_errors := array_append(v_errors, 'CO debe estar entre 0 y 100 mg/m³');
      v_is_valid := FALSE;
    END IF;
  END IF;
  
  -- Validar O3 (μg/m³) - Típicamente 0-500
  IF p_o3 IS NOT NULL THEN
    IF p_o3 < 0 OR p_o3 > 1000 THEN
      v_errors := array_append(v_errors, 'O3 debe estar entre 0 y 1000 μg/m³');
      v_is_valid := FALSE;
    END IF;
  END IF;

  -- Retornar resultado
  RETURN QUERY SELECT v_is_valid, v_errors;
END;
$$ LANGUAGE plpgsql;

-- Función para calcular AQI basado en PM2.5
CREATE OR REPLACE FUNCTION calculate_aqi_from_pm25(
  p_pm25 REAL
) RETURNS TABLE (
  aqi INTEGER,
  aqi_category TEXT
) AS $$
DECLARE
  v_aqi INTEGER;
  v_category TEXT;
BEGIN
  IF p_pm25 IS NULL THEN
    v_aqi := NULL;
    v_category := NULL;
  ELSIF p_pm25 <= 12 THEN
    v_aqi := ROUND((50.0 / 12.0) * p_pm25);
    v_category := 'good';
  ELSIF p_pm25 <= 35.4 THEN
    v_aqi := ROUND(50.0 + ((100.0 - 51.0) / (35.4 - 12.1)) * (p_pm25 - 12.1));
    v_category := 'moderate';
  ELSIF p_pm25 <= 55.4 THEN
    v_aqi := ROUND(100.0 + ((150.0 - 101.0) / (55.4 - 35.5)) * (p_pm25 - 35.5));
    v_category := 'unhealthy_sensitive';
  ELSIF p_pm25 <= 150.4 THEN
    v_aqi := ROUND(150.0 + ((200.0 - 151.0) / (150.4 - 55.5)) * (p_pm25 - 55.5));
    v_category := 'unhealthy';
  ELSIF p_pm25 <= 250.4 THEN
    v_aqi := ROUND(200.0 + ((300.0 - 201.0) / (250.4 - 150.5)) * (p_pm25 - 150.5));
    v_category := 'very_unhealthy';
  ELSE
    v_aqi := ROUND(300.0 + ((500.0 - 301.0) / (500.4 - 250.5)) * (p_pm25 - 250.5));
    v_category := 'hazardous';
  END IF;
  
  -- Asegurar que AQI esté en el rango 0-500
  IF v_aqi IS NOT NULL THEN
    v_aqi := GREATEST(0, LEAST(500, v_aqi));
  END IF;

  -- Retornar resultado
  RETURN QUERY SELECT v_aqi, v_category;
END;
$$ LANGUAGE plpgsql;

-- Trigger para validar datos de calidad del aire antes de insertar
CREATE OR REPLACE FUNCTION validate_air_quality_before_insert()
  RETURNS TRIGGER AS $$
DECLARE
  validation_result RECORD;
BEGIN
  -- Llamar a la función de validación
  SELECT * FROM validate_air_quality_data(
    NEW.pm25, NEW.pm10, NEW.no2, NEW.so2, NEW.co, NEW.o3
  ) INTO validation_result;
  
  -- Si los datos no son válidos, establecer quality_flag a 1 (datos inválidos)
  IF NOT validation_result.is_valid THEN
    NEW.quality_flag := 1;
  END IF;
  
  -- Si no se proporcionó AQI pero sí PM2.5, calcularlo
  IF NEW.aqi IS NULL AND NEW.pm25 IS NOT NULL THEN
    SELECT * FROM calculate_aqi_from_pm25(NEW.pm25) INTO validation_result;
    NEW.aqi := validation_result.aqi;
    NEW.aqi_category := validation_result.aqi_category;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar el trigger a la tabla ground_air_quality
DROP TRIGGER IF EXISTS validate_air_quality_trigger ON ground_air_quality;
CREATE TRIGGER validate_air_quality_trigger
  BEFORE INSERT ON ground_air_quality
  FOR EACH ROW
  EXECUTE FUNCTION validate_air_quality_before_insert();