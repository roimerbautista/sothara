-- Migración inicial para la aplicación de monitoreo de calidad del aire TEMPO
-- Creada para Supabase PostgreSQL

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Tabla de usuarios (extiende auth.users de Supabase)
CREATE TABLE public.user_profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    location GEOGRAPHY(POINT, 4326),
    notification_preferences JSONB DEFAULT '{
        "air_quality_alerts": true,
        "daily_forecast": false,
        "severe_pollution": true,
        "email_notifications": true,
        "push_notifications": true
    }'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de regiones geográficas
CREATE TABLE public.regions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL, -- Ej: "TX", "CA", "MX-DF"
    country_code TEXT NOT NULL, -- Ej: "US", "CA", "MX"
    geometry GEOGRAPHY(MULTIPOLYGON, 4326) NOT NULL,
    population INTEGER,
    timezone TEXT DEFAULT 'UTC',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de estaciones de monitoreo terrestres
CREATE TABLE public.ground_stations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    station_id TEXT UNIQUE NOT NULL, -- ID oficial de la estación (EPA, etc.)
    name TEXT NOT NULL,
    agency TEXT, -- EPA, Environment Canada, etc.
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    elevation REAL, -- metros sobre el nivel del mar
    station_type TEXT CHECK (station_type IN ('urban', 'suburban', 'rural', 'industrial', 'background')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
    metadata JSONB, -- información adicional específica de la estación
    region_id UUID REFERENCES public.regions(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de datos TEMPO (satelitales)
CREATE TABLE public.tempo_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    scan_time TIMESTAMP WITH TIME ZONE NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    
    -- Datos principales de TEMPO
    no2_column_density REAL, -- Dióxido de nitrógeno (molec/cm²)
    no2_tropospheric REAL, -- NO2 troposférico
    no2_stratospheric REAL, -- NO2 estratosférico
    
    formaldehyde_column_density REAL, -- Formaldehído (molec/cm²)
    
    ozone_total_column REAL, -- Ozono total (DU - Dobson Units)
    ozone_tropospheric REAL, -- Ozono troposférico
    ozone_surface REAL, -- Ozono superficial estimado
    
    -- Datos de calidad y metadatos
    cloud_fraction REAL, -- Fracción de nubes (0-1)
    cloud_pressure REAL, -- Presión de nubes (hPa)
    aerosol_index REAL, -- Índice de aerosoles
    
    -- Información de calidad de datos
    quality_flag INTEGER, -- Flag de calidad del dato
    processing_level TEXT, -- L2, L3, etc.
    spatial_resolution_km REAL, -- Resolución espacial en km
    
    -- Metadatos adicionales
    solar_zenith_angle REAL,
    viewing_zenith_angle REAL,
    relative_azimuth_angle REAL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de datos meteorológicos
CREATE TABLE public.weather_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    
    -- Datos meteorológicos básicos
    temperature REAL, -- °C
    humidity REAL, -- %
    pressure REAL, -- hPa
    
    -- Datos de viento
    wind_speed REAL, -- m/s
    wind_direction REAL, -- grados (0-360)
    wind_gust REAL, -- m/s
    
    -- Precipitación y visibilidad
    precipitation REAL, -- mm
    visibility REAL, -- km
    
    -- Radiación solar
    solar_radiation REAL, -- W/m²
    uv_index REAL,
    
    -- Fuente de datos
    data_source TEXT, -- NOAA, Environment Canada, etc.
    station_id TEXT, -- ID de la estación meteorológica
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de mediciones de calidad del aire terrestres
CREATE TABLE public.ground_air_quality (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    station_id UUID REFERENCES public.ground_stations(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Contaminantes principales (μg/m³)
    pm25 REAL, -- PM2.5
    pm10 REAL, -- PM10
    no2 REAL, -- Dióxido de nitrógeno
    so2 REAL, -- Dióxido de azufre
    co REAL, -- Monóxido de carbono (mg/m³)
    o3 REAL, -- Ozono
    
    -- Índices de calidad del aire
    aqi INTEGER, -- Air Quality Index
    aqi_category TEXT CHECK (aqi_category IN ('good', 'moderate', 'unhealthy_sensitive', 'unhealthy', 'very_unhealthy', 'hazardous')),
    
    -- Metadatos
    measurement_method TEXT, -- método de medición
    quality_flag INTEGER, -- flag de calidad
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de pronósticos de calidad del aire
CREATE TABLE public.air_quality_forecasts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    forecast_time TIMESTAMP WITH TIME ZONE NOT NULL, -- cuándo se hizo el pronóstico
    valid_time TIMESTAMP WITH TIME ZONE NOT NULL, -- para cuándo es válido
    
    -- Pronósticos de contaminantes
    predicted_pm25 REAL,
    predicted_pm10 REAL,
    predicted_no2 REAL,
    predicted_o3 REAL,
    
    -- Pronóstico de AQI
    predicted_aqi INTEGER,
    predicted_aqi_category TEXT CHECK (predicted_aqi_category IN ('good', 'moderate', 'unhealthy_sensitive', 'unhealthy', 'very_unhealthy', 'hazardous')),
    
    -- Confianza del pronóstico
    confidence_level REAL, -- 0-1
    
    -- Modelo utilizado
    model_name TEXT,
    model_version TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de alertas de calidad del aire
CREATE TABLE public.air_quality_alerts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    alert_type TEXT NOT NULL CHECK (alert_type IN ('poor_air_quality', 'severe_pollution', 'wildfire_smoke', 'dust_storm', 'ozone_warning')),
    severity TEXT NOT NULL CHECK (severity IN ('low', 'moderate', 'high', 'severe')),
    
    -- Ubicación y tiempo
    affected_area GEOGRAPHY(POLYGON, 4326) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    
    -- Contenido de la alerta
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    recommendations TEXT, -- recomendaciones para el público
    
    -- Datos que causaron la alerta
    trigger_data JSONB, -- datos específicos que activaron la alerta
    
    -- Estado de la alerta
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
    
    -- Metadatos
    issued_by TEXT, -- agencia o sistema que emitió la alerta
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de notificaciones a usuarios
CREATE TABLE public.user_notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    alert_id UUID REFERENCES public.air_quality_alerts(id) ON DELETE CASCADE,
    
    notification_type TEXT NOT NULL CHECK (notification_type IN ('email', 'push', 'sms')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
    
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de configuraciones del sistema
CREATE TABLE public.system_config (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    config_key TEXT UNIQUE NOT NULL,
    config_value JSONB NOT NULL,
    description TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para optimización de consultas

-- Índices espaciales
CREATE INDEX idx_user_profiles_location ON public.user_profiles USING GIST (location);
CREATE INDEX idx_regions_geometry ON public.regions USING GIST (geometry);
CREATE INDEX idx_ground_stations_location ON public.ground_stations USING GIST (location);
CREATE INDEX idx_tempo_data_location ON public.tempo_data USING GIST (location);
CREATE INDEX idx_weather_data_location ON public.weather_data USING GIST (location);
CREATE INDEX idx_air_quality_alerts_affected_area ON public.air_quality_alerts USING GIST (affected_area);

-- Índices temporales
CREATE INDEX idx_tempo_data_scan_time ON public.tempo_data (scan_time DESC);
CREATE INDEX idx_weather_data_timestamp ON public.weather_data (timestamp DESC);
CREATE INDEX idx_ground_air_quality_timestamp ON public.ground_air_quality (timestamp DESC);
CREATE INDEX idx_air_quality_forecasts_valid_time ON public.air_quality_forecasts (valid_time DESC);
CREATE INDEX idx_air_quality_alerts_start_time ON public.air_quality_alerts (start_time DESC);

-- Índices compuestos
CREATE INDEX idx_tempo_data_location_time ON public.tempo_data (location, scan_time DESC);
CREATE INDEX idx_ground_air_quality_station_time ON public.ground_air_quality (station_id, timestamp DESC);
CREATE INDEX idx_user_notifications_user_status ON public.user_notifications (user_id, status);

-- Configuración de Row Level Security (RLS)

-- Habilitar RLS en todas las tablas
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ground_stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tempo_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ground_air_quality ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.air_quality_forecasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.air_quality_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- Políticas RLS básicas

-- Los usuarios solo pueden ver y editar su propio perfil
CREATE POLICY "Users can view own profile" ON public.user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Datos públicos de solo lectura (regiones, estaciones, datos ambientales)
CREATE POLICY "Public read access" ON public.regions
    FOR SELECT USING (true);

CREATE POLICY "Public read access" ON public.ground_stations
    FOR SELECT USING (true);

CREATE POLICY "Public read access" ON public.tempo_data
    FOR SELECT USING (true);

CREATE POLICY "Public read access" ON public.weather_data
    FOR SELECT USING (true);

CREATE POLICY "Public read access" ON public.ground_air_quality
    FOR SELECT USING (true);

CREATE POLICY "Public read access" ON public.air_quality_forecasts
    FOR SELECT USING (true);

CREATE POLICY "Public read access" ON public.air_quality_alerts
    FOR SELECT USING (true);

-- Los usuarios solo pueden ver sus propias notificaciones
CREATE POLICY "Users can view own notifications" ON public.user_notifications
    FOR SELECT USING (auth.uid() = user_id);

-- Solo administradores pueden acceder a configuración del sistema
CREATE POLICY "Admin access only" ON public.system_config
    FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Funciones auxiliares

-- Función para calcular AQI basado en PM2.5
CREATE OR REPLACE FUNCTION calculate_aqi_pm25(pm25_value REAL)
RETURNS INTEGER AS $$
BEGIN
    IF pm25_value IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Cálculo simplificado del AQI para PM2.5 (EPA)
    CASE
        WHEN pm25_value <= 12.0 THEN
            RETURN ROUND((50.0 / 12.0) * pm25_value);
        WHEN pm25_value <= 35.4 THEN
            RETURN ROUND(((100.0 - 51.0) / (35.4 - 12.1)) * (pm25_value - 12.1) + 51.0);
        WHEN pm25_value <= 55.4 THEN
            RETURN ROUND(((150.0 - 101.0) / (55.4 - 35.5)) * (pm25_value - 35.5) + 101.0);
        WHEN pm25_value <= 150.4 THEN
            RETURN ROUND(((200.0 - 151.0) / (150.4 - 55.5)) * (pm25_value - 55.5) + 151.0);
        WHEN pm25_value <= 250.4 THEN
            RETURN ROUND(((300.0 - 201.0) / (250.4 - 150.5)) * (pm25_value - 150.5) + 201.0);
        ELSE
            RETURN ROUND(((500.0 - 301.0) / (500.4 - 250.5)) * (pm25_value - 250.5) + 301.0);
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener categoría AQI
CREATE OR REPLACE FUNCTION get_aqi_category(aqi_value INTEGER)
RETURNS TEXT AS $$
BEGIN
    IF aqi_value IS NULL THEN
        RETURN NULL;
    END IF;
    
    CASE
        WHEN aqi_value <= 50 THEN RETURN 'good';
        WHEN aqi_value <= 100 THEN RETURN 'moderate';
        WHEN aqi_value <= 150 THEN RETURN 'unhealthy_sensitive';
        WHEN aqi_value <= 200 THEN RETURN 'unhealthy';
        WHEN aqi_value <= 300 THEN RETURN 'very_unhealthy';
        ELSE RETURN 'hazardous';
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a tablas que tienen updated_at
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ground_stations_updated_at
    BEFORE UPDATE ON public.ground_stations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_air_quality_alerts_updated_at
    BEFORE UPDATE ON public.air_quality_alerts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_config_updated_at
    BEFORE UPDATE ON public.system_config
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insertar configuraciones iniciales del sistema
INSERT INTO public.system_config (config_key, config_value, description) VALUES
('tempo_api_settings', '{
    "base_url": "https://asdc.larc.nasa.gov/data/TEMPO",
    "update_interval_minutes": 60,
    "max_retries": 3,
    "timeout_seconds": 30
}', 'Configuración para la API de datos TEMPO'),

('alert_thresholds', '{
    "pm25": {"moderate": 35.4, "unhealthy": 55.4, "very_unhealthy": 150.4},
    "no2": {"moderate": 100, "unhealthy": 200, "very_unhealthy": 400},
    "o3": {"moderate": 70, "unhealthy": 85, "very_unhealthy": 105}
}', 'Umbrales para generar alertas de calidad del aire'),

('notification_settings', '{
    "max_daily_notifications": 5,
    "quiet_hours": {"start": "22:00", "end": "07:00"},
    "batch_interval_minutes": 15
}', 'Configuración del sistema de notificaciones');

-- Trigger para crear perfil de usuario automáticamente al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Comentarios en las tablas
COMMENT ON TABLE public.user_profiles IS 'Perfiles de usuario extendidos de Supabase Auth';
COMMENT ON TABLE public.regions IS 'Regiones geográficas para organización de datos';
COMMENT ON TABLE public.ground_stations IS 'Estaciones de monitoreo de calidad del aire terrestres';
COMMENT ON TABLE public.tempo_data IS 'Datos satelitales de la misión TEMPO de NASA';
COMMENT ON TABLE public.weather_data IS 'Datos meteorológicos de diversas fuentes';
COMMENT ON TABLE public.ground_air_quality IS 'Mediciones de calidad del aire de estaciones terrestres';
COMMENT ON TABLE public.air_quality_forecasts IS 'Pronósticos de calidad del aire generados por modelos';
COMMENT ON TABLE public.air_quality_alerts IS 'Alertas de calidad del aire para el público';
COMMENT ON TABLE public.user_notifications IS 'Notificaciones enviadas a usuarios';
COMMENT ON TABLE public.system_config IS 'Configuraciones del sistema';