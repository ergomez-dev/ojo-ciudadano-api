# 🌍 GeoFix API

API REST para reportes ciudadanos geolocalizados. Permite reportar incidentes en la ciudad con ubicación y fotos, y consultar incidentes cercanos usando consultas geoespaciales.

## 📋 Stack Técnico

- **Runtime:** Node.js
- **Framework:** Express.js
- **Base de Datos:** PostgreSQL + PostGIS
- **Uploads:** Multer (archivos locales)
- **CORS:** Habilitado

## 🚀 Instalación Rápida

### Requisitos Previos

- **Node.js** v16+ instalado
- **PostgreSQL** 13+ con extensión **PostGIS** activa
- **Git** (opcional)

### 1. Clonar/descargar el repositorio

```bash
cd ojo-ciudadano-api
```

### 2. Instalar dependencias

```bash
npm install
```

Si quieres desarrollo con `nodemon`:
```bash
npm install --save-dev nodemon
```

### 3. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales PostgreSQL:

```env
PORT=3000
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_HOST=localhost
DB_PORT=5432
DB_NAME=geofix_db
NODE_ENV=development
UPLOAD_DIR=uploads
MAX_FILE_SIZE=5242880
```

### 4. Crear base de datos

```bash
# Conectarse a PostgreSQL como admin
psql -U postgres

# En la terminal psql:
CREATE DATABASE geofix_db;
\connect geofix_db
\i /ruta/a/init-db.sql
```

O en una línea:

```bash
psql -U postgres -d postgres -c "CREATE DATABASE geofix_db;"
psql -U postgres -d geofix_db -f init-db.sql
```

### 5. Iniciar el servidor

**Modo normal:**
```bash
npm start
```

**Modo desarrollo (con auto-reload):**
```bash
npm run dev
```

Deberías ver:
```
╔════════════════════════════════════════╗
║  🚀 GeoFix API iniciado correctamente  ║
║  🌍 http://localhost:3000             ║
║  📡 Modo: development                  ║
╚════════════════════════════════════════╝
```

---

## 📡 Documentación de Endpoints

### 1️⃣ Subir Imagen

**Endpoint:** `POST /api/upload`

**Headers:**
```
Content-Type: multipart/form-data
```

**Body (form-data):**
- `foto` (file): Imagen JPEG, PNG o WebP (máx 5MB)

**Ejemplo con cURL:**

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "foto=@/ruta/a/imagen.jpg"
```

**Respuesta exitosa (201):**

```json
{
  "status": "success",
  "message": "Imagen subida correctamente",
  "data": {
    "photo_url": "/uploads/incident_1718291234567.jpg",
    "filename": "incident_1718291234567.jpg"
  }
}
```

**Errores comunes:**
- `400` - No se envió archivo o formato no permitido
- `413` - Archivo demasiado grande

---

### 2️⃣ Crear Incidente

**Endpoint:** `POST /api/incidents`

**Headers:**
```
Content-Type: application/json
```

**Body JSON:**

```json
{
  "title": "Bache en calle principal",
  "type": "road_damage",
  "lat": 4.7110,
  "lng": -74.0721,
  "photo_url": "/uploads/incident_1718291234567.jpg",
  "description": "Hay un bache grande en la calle 45"
}
```

**Campos requeridos:**
- `title` (string): Título del incidente
- `type` (enum): Tipo de incidente
  - `road_damage`, `flood`, `accident`, `trash`, `street_light`, `water_leak`, `other`
- `lat` (number): Latitud (-90 a 90)
- `lng` (number): Longitud (-180 a 180)
- `photo_url` (string): URL de la foto (obtenida del endpoint `/api/upload`)

**Campos opcionales:**
- `description` (string): Descripción detallada

**Ejemplo con cURL:**

```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Bache en calle",
    "type": "road_damage",
    "lat": 4.7110,
    "lng": -74.0721,
    "photo_url": "/uploads/incident_1718291234567.jpg",
    "description": "Bache grande que daña los autos"
  }'
```

**Respuesta exitosa (201):**

```json
{
  "status": "success",
  "message": "Incidente creado correctamente",
  "data": {
    "id": 1,
    "title": "Bache en calle",
    "type": "road_damage",
    "lat": 4.7110,
    "lng": -74.0721,
    "photo_url": "/uploads/incident_1718291234567.jpg",
    "status": "new",
    "priority": "medium",
    "created_at": "2024-06-13T10:30:45.123Z"
  }
}
```

**Errores comunes:**
- `400` - Faltan campos o coordenadas inválidas
- `500` - Error en base de datos

---

### 3️⃣ Obtener Incidentes por Zona (Radio)

**Endpoint:** `GET /api/incidents`

**Query Parameters:**
- `lat` (number, requerido): Latitud del centro de búsqueda
- `lng` (number, requerido): Longitud del centro de búsqueda
- `radius` (number, requerido): Radio en metros

**Ejemplo con cURL:**

```bash
curl "http://localhost:3000/api/incidents?lat=4.7110&lng=-74.0721&radius=500"
```

**Respuesta exitosa (200):**

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "title": "Bache en calle",
      "type": "road_damage",
      "lat": 4.7110,
      "lng": -74.0721,
      "photo_url": "/uploads/incident_1718291234567.jpg",
      "description": "Bache grande",
      "status": "new",
      "priority": "medium",
      "created_at": "2024-06-13T10:30:45.123Z",
      "distance_m": 45.32
    },
    {
      "id": 2,
      "title": "Inundación",
      "type": "flood",
      "lat": 4.7115,
      "lng": -74.0725,
      "photo_url": "/uploads/incident_1718291234568.jpg",
      "status": "in_progress",
      "priority": "critical",
      "created_at": "2024-06-13T09:15:00.000Z",
      "distance_m": 287.45
    }
  ],
  "count": 2,
  "search": {
    "center": { "lat": 4.7110, "lng": -74.0721 },
    "radius_m": 500
  }
}
```

**Cómo funciona:**
- Usa `ST_DWithin` (consulta geoespacial PostGIS) para calcular distancias
- Retorna incidentes ordenados por distancia (más cercanos primero)
- Incluye `distance_m`: distancia en metros del punto de búsqueda

---

### 4️⃣ Obtener Detalle de Incidente

**Endpoint:** `GET /api/incidents/:id`

**Ejemplo con cURL:**

```bash
curl "http://localhost:3000/api/incidents/1"
```

**Respuesta exitosa (200):**

```json
{
  "status": "success",
  "data": {
    "id": 1,
    "title": "Bache en calle",
    "type": "road_damage",
    "lat": 4.7110,
    "lng": -74.0721,
    "photo_url": "/uploads/incident_1718291234567.jpg",
    "description": "Bache grande que daña los autos",
    "status": "new",
    "priority": "medium",
    "created_at": "2024-06-13T10:30:45.123Z"
  }
}
```

**Errores comunes:**
- `404` - Incidente no encontrado

---

### 5️⃣ Actualizar Incidente (Estado/Prioridad)

**Endpoint:** `PUT /api/incidents/:id`

**Headers:**
```
Content-Type: application/json
```

**Body JSON:**

```json
{
  "status": "in_progress",
  "priority": "high"
}
```

**Campos actualizables:**
- `status`: `new`, `in_progress`, `resolved`, `archived`
- `priority`: `low`, `medium`, `high`, `critical`

**Ejemplo con cURL:**

```bash
curl -X PUT http://localhost:3000/api/incidents/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "resolved",
    "priority": "low"
  }'
```

**Respuesta exitosa (200):**

```json
{
  "status": "success",
  "message": "Incidente actualizado",
  "data": {
    "id": 1,
    "title": "Bache en calle",
    "type": "road_damage",
    "lat": 4.7110,
    "lng": -74.0721,
    "photo_url": "/uploads/incident_1718291234567.jpg",
    "status": "resolved",
    "priority": "low",
    "updated_at": "2024-06-13T11:00:00.000Z"
  }
}
```

---

### 6️⃣ Eliminar Incidente

**Endpoint:** `DELETE /api/incidents/:id`

**Ejemplo con cURL:**

```bash
curl -X DELETE http://localhost:3000/api/incidents/1
```

**Respuesta exitosa (200):**

```json
{
  "status": "success",
  "message": "Incidente eliminado correctamente",
  "data": {
    "id": 1
  }
}
```

---

## 🧪 Testing Completo (Flujo)

### Paso 1: Crear base de datos

```bash
psql -U postgres -d postgres -c "CREATE DATABASE geofix_db;"
psql -U postgres -d geofix_db -f init-db.sql
```

### Paso 2: Iniciar servidor

```bash
npm start
```

### Paso 3: Subir una imagen

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "foto=@imagen.jpg"

# Respuesta: {"photo_url": "/uploads/incident_xyz.jpg", ...}
# Guarda este URL para el siguiente paso
```

### Paso 4: Crear un incidente

```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Bache en calle",
    "type": "road_damage",
    "lat": 4.7110,
    "lng": -74.0721,
    "photo_url": "/uploads/incident_1718291234567.jpg"
  }'

# Respuesta: {"id": 1, ...}
```

### Paso 5: Buscar incidentes en radio

```bash
curl "http://localhost:3000/api/incidents?lat=4.7110&lng=-74.0721&radius=1000"
```

### Paso 6: Actualizar estado

```bash
curl -X PUT http://localhost:3000/api/incidents/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress", "priority": "high"}'
```

### Paso 7: Eliminar

```bash
curl -X DELETE http://localhost:3000/api/incidents/1
```

---

## 🔍 Consultas SQL Geoespaciales Clave

### Inserción correcta con PostGIS

```sql
-- Cuando INSERT incluye location:
INSERT INTO incidents (..., location)
VALUES (..., ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography);

-- IMPORTANTE: ST_MakePoint recibe (longitude, latitude) en ese orden
```

### Búsqueda por radio

```sql
-- Encontrar todos los incidentes a menos de 500 metros
SELECT * FROM incidents
WHERE ST_DWithin(
  location,
  ST_SetSRID(ST_MakePoint(-74.0721, 4.7110), 4326)::geography,
  500  -- metros
);
```

---

## 📁 Estructura del Proyecto

```
ojo-ciudadano-api/
├── src/
│   ├── index.js                    # Servidor principal
│   ├── config/
│   │   └── db.js                   # Pool de conexiones PostgreSQL
│   ├── routes/
│   │   ├── incidents.routes.js     # Rutas de incidentes
│   │   └── upload.routes.js        # Rutas de upload
│   ├── controllers/
│   │   ├── incidents.controller.js # Lógica de incidentes
│   │   └── upload.controller.js    # Lógica de upload
│   └── middleware/
│       ├── upload.middleware.js    # Config multer
│       └── errorHandler.js         # Manejo global de errores
├── uploads/                        # Carpeta para archivos (creada automáticamente)
├── init-db.sql                     # Script SQL de inicialización
├── .env.example                    # Variables de entorno (plantilla)
├── package.json                    # Dependencias
└── README.md                       # Este archivo
```

---

## 🛠 Troubleshooting

### Error: "ECONNREFUSED - Cannot connect to PostgreSQL"

**Solución:**
```bash
# Verificar que PostgreSQL está corriendo
psql -U postgres -c "SELECT 1;"

# Si falla, iniciar PostgreSQL:
# En Windows:
net start postgresql-x64-13

# En macOS:
brew services start postgresql

# En Linux:
sudo systemctl start postgresql
```

### Error: "Extension postgis not found"

**Solución:**
```bash
# Conectar a DB y crear extensión:
psql -U postgres -d geofix_db
CREATE EXTENSION postgis;
\q
```

### Error: "No such file or directory: uploads"

**Solución:** El directorio se crea automáticamente. Si no aparece, crea manualmente:

```bash
mkdir uploads
```

### Las imágenes suben pero no aparecen

**Verificar:**
1. Que la carpeta `uploads/` exista
2. Que Express sirva archivos estáticos: ✓ Ya incluido en `src/index.js`
3. Que el `photo_url` sea la ruta relativa retornada por `/api/upload`

---

## 🚀 Próximos Pasos (no implementados)

- [ ] Autenticación (JWT)
- [ ] Roles y permisos (admin, ciudadano, autoridad)
- [ ] Paginación en búsquedas
- [ ] Filtros avanzados (por tipo, estado, fecha)
- [ ] Frontend (React/Vue)
- [ ] Caché con Redis
- [ ] Logs con Winston
- [ ] Tests automatizados
- [ ] Docker Compose

---

## 📄 Licencia

MIT

---

## 👥 Contacto

Para preguntas o reporte de bugs, abre un issue en el repositorio.

¡Gracias por usar GeoFix! 🌍