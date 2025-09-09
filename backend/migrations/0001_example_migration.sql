-- Ejemplo de migración para Supabase
-- Crea una tabla de prueba
CREATE TABLE test_table (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Agrega un índice si es necesario
CREATE INDEX idx_test_table_name ON test_table(name);