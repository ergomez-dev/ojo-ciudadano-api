-- ========================================
-- GeoFix: Script de inicialización DB
-- ========================================

-- 1. Crear extensiones necesarias
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;

-- 2. Crear tipos ENUM para status y priority
CREATE TYPE incident_status AS ENUM ('new', 'in_progress', 'resolved', 'archived');
CREATE TYPE incident_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE incident_type AS ENUM (
  'road_damage',
  'flood',
  'accident',
  'trash',
  'street_light',
  'water_leak',
  'other'
);

-- 3. Crear tabla incidents con soporte geoespacial
CREATE TABLE IF NOT EXISTS incidents (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  type incident_type NOT NULL,
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  photo_url TEXT NOT NULL,
  description TEXT,
  status incident_status DEFAULT 'new',
  priority incident_priority DEFAULT 'medium',
  
  -- Columna geográfica: punto en EPSG:4326 (WGS84)
  -- ST_SetSRID(ST_MakePoint(lng, lat), 4326) la crea en INSERT
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT valid_latitude CHECK (lat >= -90 AND lat <= 90),
  CONSTRAINT valid_longitude CHECK (lng >= -180 AND lng <= 180)
);

-- 4. Crear índices para optimizar consultas
-- Índice GIST para búsquedas espaciales rápidas (ST_DWithin)
CREATE INDEX IF NOT EXISTS idx_incidents_location 
  ON incidents USING GIST (location);

-- Índices para filtros comunes
CREATE INDEX IF NOT EXISTS idx_incidents_status 
  ON incidents (status);

CREATE INDEX IF NOT EXISTS idx_incidents_type 
  ON incidents (type);

CREATE INDEX IF NOT EXISTS idx_incidents_created_at 
  ON incidents (created_at DESC);

-- Índice para búsquedas por estado y prioridad combinadas
CREATE INDEX IF NOT EXISTS idx_incidents_status_priority 
  ON incidents (status, priority);

-- 5. Crear función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_incidents_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Crear trigger para actualizar timestamp
DROP TRIGGER IF EXISTS trigger_update_incidents_timestamp ON incidents;
CREATE TRIGGER trigger_update_incidents_timestamp
BEFORE UPDATE ON incidents
FOR EACH ROW
EXECUTE FUNCTION update_incidents_timestamp();

-- 7. Datos de ejemplo (opcional)
-- Descomenta para llenar la BD con datos de prueba
/*
INSERT INTO incidents (title, type, lat, lng, photo_url, description, status, priority, location)
VALUES 
(
  'Bache en calle principal',
  'road_damage',
  4.7110,
  -74.0721,
  '/uploads/sample1.jpg',
  'Hay un bache grande en la calle 45 entre carreras 15 y 16',
  'new',
  'high',
  ST_SetSRID(ST_MakePoint(-74.0721, 4.7110), 4326)::geography
),
(
  'Inundación por lluvia',
  'flood',
  4.7120,
  -74.0730,
  '/uploads/sample2.jpg',
  'La zona se inunda cada vez que llueve',
  'in_progress',
  'critical',
  ST_SetSRID(ST_MakePoint(-74.0730, 4.7120), 4326)::geography
);
*/

-- Mostrar tabla creada
\d incidents
