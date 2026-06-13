-- ========================================
-- GeoFix: Script de inicialización BD
-- Estructura simplificada para MVP (sin PostGIS)
-- ========================================

-- 1. Definir tipos ENUM
CREATE TYPE user_role AS ENUM ('citizen', 'agent', 'admin');
CREATE TYPE incident_status AS ENUM ('pending', 'reviewed', 'in_progress', 'resolved');
CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high');

-- 2. Tabla de Usuarios (Ciudadanos y Agentes)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100),
    role user_role DEFAULT 'citizen',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices en users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 3. Tabla de Tipos de Incidencia
CREATE TABLE IF NOT EXISTS incident_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    category VARCHAR(50),
    description TEXT,
    weight INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Insertar tipos predefinidos
INSERT INTO incident_types (name, category, weight) VALUES 
('Bache', 'Infraestructura', 3),
('Luminaria Fundida', 'Infraestructura', 2),
('Cables Sueltos', 'Seguridad', 10),
('Basura', 'Limpieza', 1),
('Inundación', 'Seguridad', 9),
('Accidente', 'Seguridad', 8),
('Fuga de Agua', 'Infraestructura', 5),
('Otro', 'Otros', 1)
ON CONFLICT DO NOTHING;

-- 4. Tabla de Incidencias (núcleo del sistema)
CREATE TABLE IF NOT EXISTS incidents (
    id SERIAL PRIMARY KEY,
    
    -- Relaciones
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type_id INT NOT NULL REFERENCES incident_types(id),
    assigned_agent_id INT REFERENCES users(id) ON DELETE SET NULL,
    solved_by_id INT REFERENCES users(id) ON DELETE SET NULL,
    
    -- Datos básicos
    title VARCHAR(150) NOT NULL,
    description TEXT,
    
    -- Coordenadas simples (sin PostGIS)
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    
    -- Estado y prioridad
    status incident_status DEFAULT 'pending',
    priority priority_level DEFAULT 'medium',
    
    -- Imagen
    photo_filename VARCHAR(255),
    
    -- Notas y resolución
    resolution_notes TEXT,
    resolved_at TIMESTAMP,
    
    -- Auditoría
    reviewed_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    CONSTRAINT valid_latitude CHECK (latitude >= -90 AND latitude <= 90),
    CONSTRAINT valid_longitude CHECK (longitude >= -180 AND longitude <= 180)
);

-- Índices en incidents
CREATE INDEX IF NOT EXISTS idx_incidents_user ON incidents(user_id);
CREATE INDEX IF NOT EXISTS idx_incidents_type ON incidents(type_id);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_priority ON incidents(priority);
CREATE INDEX IF NOT EXISTS idx_incidents_assigned ON incidents(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_incidents_solved ON incidents(solved_by_id);
CREATE INDEX IF NOT EXISTS idx_incidents_created_at ON incidents(created_at DESC);

-- Índice para búsquedas combinadas frecuentes
CREATE INDEX IF NOT EXISTS idx_incidents_status_priority ON incidents(status, priority);

-- 5. Tabla de Especialización de Agentes
CREATE TABLE IF NOT EXISTS agent_specializations (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type_id INT NOT NULL REFERENCES incident_types(id) ON DELETE CASCADE,
    activo BOOLEAN DEFAULT TRUE,
    fecha_asignacion TIMESTAMP DEFAULT NOW(),
    CONSTRAINT unique_agent_type UNIQUE(user_id, type_id)
);

-- Índices para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_spec_user ON agent_specializations(user_id);
CREATE INDEX IF NOT EXISTS idx_spec_type ON agent_specializations(type_id);
CREATE INDEX IF NOT EXISTS idx_spec_activo ON agent_specializations(activo);

-- 6. Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. Triggers para actualizar timestamps
DROP TRIGGER IF EXISTS trigger_update_users_timestamp ON users;
CREATE TRIGGER trigger_update_users_timestamp
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS trigger_update_incidents_timestamp ON incidents;
CREATE TRIGGER trigger_update_incidents_timestamp
BEFORE UPDATE ON incidents
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- 8. Datos de ejemplo (opcional - descomenta para usar)
/*
-- Crear usuarios de prueba
INSERT INTO users (email, full_name, role) VALUES
('juan@example.com', 'Juan Pérez', 'citizen'),
('maria@example.com', 'María García', 'agent'),
('admin@example.com', 'Admin User', 'admin')
ON CONFLICT DO NOTHING;

-- Crear incidentes de ejemplo
INSERT INTO incidents (user_id, type_id, title, description, latitude, longitude, priority) VALUES
(1, 1, 'Bache en calle principal', 'Hay un bache grande en la calle 45', 4.7110, -74.0721, 'high'),
(1, 4, 'Basura acumulada', 'Hay basura en la esquina', 4.7115, -74.0725, 'low'),
(1, 2, 'Luminaria no funciona', 'La luz de la esquina está fundida', 4.7120, -74.0720, 'medium');
*/

-- Mostrar tablas creadas
\dt
