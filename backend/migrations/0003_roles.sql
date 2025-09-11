-- Migración para sistema de roles - TEMPO Air Quality Challenge
-- Solo consumimos datos TEMPO (read-only), pero podemos gestionar otros datos

-- Tabla de roles del sistema
CREATE TABLE public.roles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    description TEXT,
    permissions JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de asignación de roles a usuarios
CREATE TABLE public.user_roles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    assigned_by UUID REFERENCES public.user_profiles(id),
    
    -- Evitar roles duplicados por usuario
    UNIQUE(user_id, role_id)
);

-- Insertar los roles principales para el challenge TEMPO
INSERT INTO public.roles (name, display_name, description, permissions) VALUES

-- 1. PÚBLICO GENERAL - Solo visualización básica
('public_user', 'Usuario Público', 
 'Acceso básico para consultar calidad del aire y recibir alertas',
 '{
    "tempo_data": {"read": true},
    "air_quality": {"read": true},
    "weather": {"read": true},
    "forecasts": {"read": true},
    "alerts": {"read": true},
    "stations": {"read": true},
    "own_profile": {"read": true, "update": true},
    "own_notifications": {"read": true, "update": true}
 }'),

-- 2. INVESTIGADOR - Acceso avanzado a datos
('researcher', 'Investigador', 
 'Acceso completo a datos históricos y herramientas de análisis avanzado',
 '{
    "tempo_data": {"read": true, "export": true, "analysis": true},
    "air_quality": {"read": true, "export": true, "analysis": true},
    "weather": {"read": true, "export": true},
    "forecasts": {"read": true, "analysis": true},
    "alerts": {"read": true},
    "stations": {"read": true},
    "analytics": {"read": true, "advanced": true},
    "reports": {"create": true, "read": true, "export": true},
    "own_profile": {"read": true, "update": true},
    "own_notifications": {"read": true, "update": true}
 }'),

-- 3. OPERADOR AMBIENTAL - Gestión de alertas y estaciones
('environmental_operator', 'Operador Ambiental', 
 'Gestiona alertas, estaciones terrestres y monitoreo operacional',
 '{
    "tempo_data": {"read": true},
    "air_quality": {"read": true, "create": true, "update": true},
    "weather": {"read": true, "create": true, "update": true},
    "forecasts": {"read": true},
    "alerts": {"read": true, "create": true, "update": true, "manage": true},
    "stations": {"read": true, "create": true, "update": true, "manage": true},
    "analytics": {"read": true},
    "reports": {"create": true, "read": true},
    "notifications": {"manage": true},
    "own_profile": {"read": true, "update": true},
    "own_notifications": {"read": true, "update": true}
 }'),

-- 4. ANALISTA DE DATOS - Pronósticos y modelos
('data_analyst', 'Analista de Datos', 
 'Crea pronósticos, modelos predictivos y análisis avanzados',
 '{
    "tempo_data": {"read": true, "export": true, "analysis": true},
    "air_quality": {"read": true, "export": true, "analysis": true},
    "weather": {"read": true, "export": true, "analysis": true},
    "forecasts": {"read": true, "create": true, "update": true, "analysis": true},
    "alerts": {"read": true, "create": true},
    "stations": {"read": true},
    "analytics": {"read": true, "advanced": true, "models": true},
    "reports": {"create": true, "read": true, "export": true, "advanced": true},
    "own_profile": {"read": true, "update": true},
    "own_notifications": {"read": true, "update": true}
 }'),

-- 5. ADMINISTRADOR DEL SISTEMA - Gestión completa
('admin', 'Administrador', 
 'Acceso completo al sistema, gestión de usuarios y configuración',
 '{
    "tempo_data": {"read": true, "export": true, "analysis": true, "admin": true},
    "air_quality": {"read": true, "create": true, "update": true, "delete": true, "admin": true},
    "weather": {"read": true, "create": true, "update": true, "delete": true},
    "forecasts": {"read": true, "create": true, "update": true, "delete": true},
    "alerts": {"read": true, "create": true, "update": true, "delete": true, "manage": true},
    "stations": {"read": true, "create": true, "update": true, "delete": true, "manage": true},
    "analytics": {"read": true, "advanced": true, "models": true, "admin": true},
    "reports": {"create": true, "read": true, "update": true, "delete": true, "export": true, "advanced": true},
    "users": {"read": true, "create": true, "update": true, "delete": true, "manage": true},
    "roles": {"read": true, "create": true, "update": true, "delete": true, "assign": true},
    "notifications": {"manage": true, "admin": true},
    "system_config": {"read": true, "update": true, "admin": true},
    "own_profile": {"read": true, "update": true},
    "own_notifications": {"read": true, "update": true}
 }');

-- Agregar columna role_id a user_profiles para rol por defecto
ALTER TABLE public.user_profiles 
ADD COLUMN default_role_id UUID REFERENCES public.roles(id);

-- Crear índices para optimización
CREATE INDEX idx_user_roles_user_id ON public.user_roles (user_id);
CREATE INDEX idx_user_roles_role_id ON public.user_roles (role_id);
CREATE INDEX idx_roles_name ON public.roles (name);
CREATE INDEX idx_roles_active ON public.roles (is_active);

-- Habilitar RLS en las nuevas tablas
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para roles

-- Solo administradores pueden gestionar roles
CREATE POLICY "Admin can manage roles" ON public.roles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur 
            JOIN public.roles r ON ur.role_id = r.id 
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

-- Todos pueden ver roles activos (para UI)
CREATE POLICY "Everyone can view active roles" ON public.roles
    FOR SELECT USING (is_active = true);

-- Los usuarios pueden ver sus propios roles
CREATE POLICY "Users can view own roles" ON public.user_roles
    FOR SELECT USING (user_id = auth.uid());

-- Solo administradores pueden asignar/remover roles
CREATE POLICY "Admin can manage user roles" ON public.user_roles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur 
            JOIN public.roles r ON ur.role_id = r.id 
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

-- Actualizar políticas RLS existentes para usar roles

-- Actualizar política de system_config para usar tabla de roles
DROP POLICY IF EXISTS "Admin access only" ON public.system_config;
CREATE POLICY "Admin access only" ON public.system_config
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur 
            JOIN public.roles r ON ur.role_id = r.id 
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

-- Función para verificar permisos de usuario
CREATE OR REPLACE FUNCTION check_user_permission(permission_path TEXT, permission_type TEXT DEFAULT 'read')
RETURNS BOOLEAN AS $$
DECLARE
    has_permission BOOLEAN := FALSE;
    user_permissions JSONB;
BEGIN
    -- Obtener todos los permisos del usuario de todos sus roles
    SELECT COALESCE(
        jsonb_agg(r.permissions),
        '[]'::jsonb
    ) INTO user_permissions
    FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = auth.uid() AND r.is_active = true;
    
    -- Verificar si tiene el permiso específico
    -- Ejemplo: permission_path = 'tempo_data', permission_type = 'read'
    SELECT EXISTS (
        SELECT 1 
        FROM jsonb_array_elements(user_permissions) AS perm
        WHERE (perm -> permission_path ->> permission_type)::boolean = true
    ) INTO has_permission;
    
    RETURN has_permission;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para obtener roles de un usuario
CREATE OR REPLACE FUNCTION get_user_roles(user_uuid UUID DEFAULT auth.uid())
RETURNS TABLE(role_name TEXT, display_name TEXT, permissions JSONB) AS $$
BEGIN
    RETURN QUERY
    SELECT r.name, r.display_name, r.permissions
    FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = user_uuid AND r.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para asignar rol por defecto a nuevos usuarios
CREATE OR REPLACE FUNCTION assign_default_role()
RETURNS TRIGGER AS $$
DECLARE
    default_role_uuid UUID;
BEGIN
    -- Obtener el ID del rol público
    SELECT id INTO default_role_uuid 
    FROM public.roles 
    WHERE name = 'public_user' AND is_active = true
    LIMIT 1;
    
    -- Asignar el rol por defecto
    IF default_role_uuid IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role_id)
        VALUES (NEW.id, default_role_uuid);
        
        -- Actualizar el rol por defecto en el perfil
        UPDATE public.user_profiles 
        SET default_role_id = default_role_uuid 
        WHERE id = NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Actualizar trigger de nuevos usuarios
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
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

-- Trigger para asignar rol por defecto después de crear el perfil
CREATE TRIGGER assign_default_role_trigger
  AFTER INSERT ON public.user_profiles
  FOR EACH ROW EXECUTE PROCEDURE assign_default_role();

-- Aplicar trigger updated_at a nuevas tablas
CREATE TRIGGER update_roles_updated_at
    BEFORE UPDATE ON public.roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Actualizar configuración del sistema para incluir configuraciones de roles
INSERT INTO public.system_config (config_key, config_value, description) VALUES
('role_permissions', '{
    "tempo_data_readonly": true,
    "max_export_records": {"public_user": 1000, "researcher": 50000, "admin": -1},
    "api_rate_limits": {"public_user": 100, "researcher": 500, "admin": 1000},
    "alert_creation_roles": ["environmental_operator", "admin"],
    "forecast_creation_roles": ["data_analyst", "admin"]
}', 'Configuración de permisos y limitaciones por rol'),

('tempo_api_access', '{
    "note": "Solo lectura - consumimos datos de NASA TEMPO API",
    "endpoints": {
        "current_data": "https://asdc.larc.nasa.gov/data/TEMPO/current",
        "historical_data": "https://asdc.larc.nasa.gov/data/TEMPO/historical",
        "metadata": "https://asdc.larc.nasa.gov/data/TEMPO/metadata"
    },
    "access_restrictions": {
        "write_access": false,
        "reason": "Challenge participants can only consume TEMPO data"
    }
}', 'Configuración de acceso a la API TEMPO - Solo lectura');

-- Comentarios en las nuevas tablas
COMMENT ON TABLE public.roles IS 'Roles del sistema con permisos específicos';
COMMENT ON TABLE public.user_roles IS 'Asignación de roles a usuarios';
COMMENT ON COLUMN public.roles.permissions IS 'Permisos en formato JSON por módulo y acción';
COMMENT ON FUNCTION check_user_permission(TEXT, TEXT) IS 'Verifica si el usuario actual tiene un permiso específico';
COMMENT ON FUNCTION get_user_roles(UUID) IS 'Obtiene todos los roles activos de un usuario';

-- Mostrar resumen de roles creados
SELECT 
    name,
    display_name,
    description,
    jsonb_pretty(permissions) as permissions_summary
FROM public.roles 
ORDER BY 
    CASE name 
        WHEN 'public_user' THEN 1
        WHEN 'researcher' THEN 2  
        WHEN 'environmental_operator' THEN 3
        WHEN 'data_analyst' THEN 4
        WHEN 'admin' THEN 5
    END;