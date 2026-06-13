# 🧪 Testing Completo GeoFix API v2.0

Guía paso a paso para probar todos los endpoints de la API.

## 📋 Requisitos Previos

- PostgreSQL corriendo localmente
- Node.js v16+
- `curl` o Postman/Insomnia

## 🔧 Setup Inicial

### 1. Crear Base de Datos

```bash
psql -U postgres

# En terminal psql:
CREATE DATABASE geofix_db;
\connect geofix_db
\i /ruta/a/init-db.sql
\q
```

O en una línea:
```bash
psql -U postgres -d postgres -c "CREATE DATABASE geofix_db;"
psql -U postgres -d geofix_db -f init-db.sql
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Configurar Variables de Entorno

```bash
cp .env.example .env
```

Verificar que `.env` tiene:
```env
PORT=3000
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=geofix_db
```

### 4. Iniciar Servidor

```bash
npm start
```

Deberías ver:
```
╔════════════════════════════════════════╗
║  🚀 GeoFix API v2.0 iniciado          ║
║  🌍 http://localhost:3000             ║
║  📡 Modo: development                  ║
╚════════════════════════════════════════╝
```

---

## ✅ Testing de Endpoints

### 1️⃣ Health Check

```bash
curl http://localhost:3000/health
```

**Respuesta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2024-06-13T14:30:00.000Z"
}
```

---

## 👥 Usuarios (Users)

### 1. Crear Usuario Ciudadano

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "fullName": "Juan Pérez",
    "role": "citizen"
  }'
```

**Respuesta:**
```json
{
  "status": "success",
  "message": "Usuario creado correctamente",
  "data": {
    "id": 1,
    "email": "juan@example.com",
    "full_name": "Juan Pérez",
    "role": "citizen",
    "created_at": "2024-06-13T14:30:00.000Z"
  }
}
```

### 2. Crear Usuario Agente

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria@example.com",
    "fullName": "María García",
    "role": "agent"
  }'
```

### 3. Crear Usuario Admin

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "fullName": "Administrador",
    "role": "admin"
  }'
```

### 4. Listar Todos los Usuarios

```bash
curl http://localhost:3000/api/users
```

### 5. Listar Usuarios por Rol

```bash
curl "http://localhost:3000/api/users?role=citizen"
curl "http://localhost:3000/api/users?role=agent"
```

### 6. Obtener Usuario por ID

```bash
curl http://localhost:3000/api/users/1
```

### 7. Actualizar Usuario

```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Juan Carlos Pérez",
    "role": "agent"
  }'
```

### 8. Eliminar Usuario

```bash
curl -X DELETE http://localhost:3000/api/users/1
```

---

## 🏷️ Tipos de Incidentes (Incident Types)

### 1. Crear Tipo de Incidente

```bash
curl -X POST http://localhost:3000/api/incident-types \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bache Crítico",
    "category": "Infraestructura",
    "weight": 5,
    "description": "Bache grande que puede dañar vehículos"
  }'
```

**Nota:** Los tipos se cargan automáticamente en init-db.sql. Este endpoint es para agregar más.

### 2. Listar Todos los Tipos

```bash
curl http://localhost:3000/api/incident-types
```

### 3. Listar Tipos por Categoría

```bash
curl "http://localhost:3000/api/incident-types?category=Infraestructura"
```

### 4. Obtener Tipo por ID

```bash
curl http://localhost:3000/api/incident-types/1
```

### 5. Actualizar Tipo

```bash
curl -X PUT http://localhost:3000/api/incident-types/1 \
  -H "Content-Type: application/json" \
  -d '{
    "weight": 7
  }'
```

### 6. Eliminar Tipo

```bash
curl -X DELETE http://localhost:3000/api/incident-types/1
```

---

## 📸 Upload (Imágenes)

### 1. Subir Imagen

```bash
# Usando archivo local
curl -X POST http://localhost:3000/api/upload \
  -F "foto=@/ruta/a/imagen.jpg"
```

O crear una imagen de prueba:
```bash
# En Linux/Mac
convert -size 100x100 xc:blue test.jpg

# En Windows (usando PowerShell)
# Crear imagen simple manualmente o usar online tool
```

**Respuesta:**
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

**Guarda el `photo_url` para usar en incidentes.**

---

## 🚨 Incidentes

### 1. Crear Incidente

```bash
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "typeId": 1,
    "title": "Bache en calle principal",
    "description": "Bache grande en la esquina de calle 45",
    "latitude": 4.7110,
    "longitude": -74.0721,
    "priority": "high",
    "photoFilename": "incident_1718291234567.jpg"
  }'
```

**Respuesta:**
```json
{
  "status": "success",
  "message": "Incidente creado correctamente",
  "data": {
    "id": 1,
    "user_id": 1,
    "type_id": 1,
    "title": "Bache en calle principal",
    "description": "Bache grande en la esquina de calle 45",
    "latitude": 4.7110,
    "longitude": -74.0721,
    "status": "pending",
    "priority": "high",
    "photo_filename": "incident_1718291234567.jpg",
    "created_at": "2024-06-13T14:35:00.000Z"
  }
}
```

**Guarda el ID del incidente para próximas pruebas.**

### 2. Crear Varios Incidentes para Testing

```bash
# Incidente 2 (cercano al primero)
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "typeId": 2,
    "title": "Luminaria fundida",
    "latitude": 4.7115,
    "longitude": -74.0725,
    "priority": "medium",
    "photoFilename": "incident_2.jpg"
  }'

# Incidente 3 (lejos del primero)
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 2,
    "typeId": 4,
    "title": "Basura acumulada",
    "latitude": 4.8000,
    "longitude": -74.1000,
    "priority": "low",
    "photoFilename": "incident_3.jpg"
  }'
```

### 3. Listar Todos los Incidentes

```bash
curl http://localhost:3000/api/incidents
```

### 4. Filtrar Incidentes

```bash
# Por estado
curl "http://localhost:3000/api/incidents?status=pending"

# Por prioridad
curl "http://localhost:3000/api/incidents?priority=high"

# Por tipo
curl "http://localhost:3000/api/incidents?typeId=1"

# Por usuario (reportero)
curl "http://localhost:3000/api/incidents?userId=1"

# Combinado
curl "http://localhost:3000/api/incidents?status=pending&priority=high&limit=10"
```

### 5. 🌍 Búsqueda por Radio (Lo más importante)

```bash
# Buscar incidentes a 1km de un punto
curl "http://localhost:3000/api/incidents?lat=4.7110&lng=-74.0721&radius=1000"
```

**Respuesta:**
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "type_id": 1,
      "title": "Bache en calle principal",
      "latitude": 4.7110,
      "longitude": -74.7721,
      "status": "pending",
      "priority": "high",
      "photo_filename": "incident_1718291234567.jpg",
      "distance_m": 0,
      "created_at": "2024-06-13T14:35:00.000Z"
    },
    {
      "id": 2,
      "user_id": 1,
      "type_id": 2,
      "title": "Luminaria fundida",
      "latitude": 4.7115,
      "longitude": -74.0725,
      "status": "pending",
      "priority": "medium",
      "distance_m": 625.5,
      "created_at": "2024-06-13T14:36:00.000Z"
    }
  ],
  "count": 2,
  "search": {
    "center": { "lat": 4.7110, "lng": -74.0721 },
    "radius_m": 1000
  }
}
```

**Nota:** El campo `distance_m` está calculado con Haversine (fórmula geográfica en JavaScript).

### 6. Buscar por Radio con Filtros

```bash
curl "http://localhost:3000/api/incidents?lat=4.7110&lng=-74.0721&radius=1000&status=pending"

curl "http://localhost:3000/api/incidents?lat=4.7110&lng=-74.0721&radius=500&priority=high"
```

### 7. Obtener Detalle de Incidente

```bash
curl http://localhost:3000/api/incidents/1
```

### 8. Actualizar Incidente

```bash
# Cambiar estado
curl -X PUT http://localhost:3000/api/incidents/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress",
    "priority": "low",
    "assignedTo": 2,
    "reviewedBy": 3
  }'
```

### 9. Estadísticas por Tipo

```bash
curl http://localhost:3000/api/incidents/stats/by-type
```

**Respuesta:**
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "name": "Bache",
      "category": "Infraestructura",
      "weight": 3,
      "count": 5,
      "pending": 3,
      "in_progress": 1,
      "resolved": 1
    }
  ]
}
```

### 10. Zonas de Calor

```bash
curl "http://localhost:3000/api/incidents/hotspots/zones?limit=5"
```

**Respuesta:**
```json
{
  "status": "success",
  "data": [
    {
      "lat_zone": 4.71,
      "lng_zone": -74.07,
      "incident_count": 12,
      "heat_score": 45
    }
  ],
  "message": "Zonas con mayor concentración de incidentes sin resolver"
}
```

### 11. Eliminar Incidente

```bash
curl -X DELETE http://localhost:3000/api/incidents/1
```

---

## 🎯 Flujo Completo de Testing

### Escenario: Ciudadano reporta bache

```bash
# 1. Ciudadano se registra
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"juan@test.com","fullName":"Juan","role":"citizen"}'
# Guarda: user_id = 1

# 2. Toma foto y la sube
curl -X POST http://localhost:3000/api/upload \
  -F "foto=@test.jpg"
# Guarda: photo_url = "/uploads/incident_xyz.jpg"

# 3. Crea reporte
curl -X POST http://localhost:3000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "userId":1,
    "typeId":1,
    "title":"Bache peligroso",
    "latitude":4.7110,
    "longitude":-74.0721,
    "priority":"high",
    "photoFilename":"incident_xyz.jpg"
  }'
# Guarda: incident_id = 1

# 4. Agente ve reportes pendientes cerca
curl "http://localhost:3000/api/incidents?lat=4.7110&lng=-74.0721&radius=500&status=pending"

# 5. Agente asigna a sí mismo y cambia a "reviewed"
curl -X PUT http://localhost:3000/api/incidents/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"reviewed","assignedTo":2}'

# 6. Agente lo marca como "in_progress"
curl -X PUT http://localhost:3000/api/incidents/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'

# 7. Cuando se resuelve
curl -X PUT http://localhost:3000/api/incidents/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"resolved"}'

# 8. Dashboard: Ver estadísticas
curl http://localhost:3000/api/incidents/stats/by-type
curl "http://localhost:3000/api/incidents/hotspots/zones"
```

---

## 📊 Archivos de Testing

### Crear archivo `test-requests.sh`

```bash
#!/bin/bash

BASE_URL="http://localhost:3000/api"

# Test 1: Crear usuario
echo "📝 Creando usuario..."
curl -X POST $BASE_URL/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","fullName":"Test User","role":"citizen"}'

echo -e "\n✅ Done!\n"
```

Ejecutar:
```bash
chmod +x test-requests.sh
./test-requests.sh
```

---

## 🐛 Troubleshooting

| Error | Causa | Solución |
|-------|-------|----------|
| `ECONNREFUSED` | PostgreSQL no corre | `pg_ctl start` o `brew services start postgresql` |
| `ERROR: database geofix_db does not exist` | BD no creada | Ejecutar `psql -U postgres -d postgres -c "CREATE DATABASE geofix_db;"` |
| `duplicate key value violates unique constraint "users_email_key"` | Email duplicado | Usar otro email en POST /api/users |
| `Foreign key violation` | user_id o type_id no existe | Crear usuario/tipo primero |
| `404 - Incidente no encontrado` | ID inválido | Verificar que el incidente existe con GET |

---

## 🎓 Próximos Tests

Cuando hayas validado todo lo anterior:

1. **Tests con inválidos:** Coordenadas fuera de rango, emails duplicados, etc
2. **Tests de rendimiento:** Crear 1000 incidentes y medir tiempo de búsqueda
3. **Tests de autorización:** Cuando agregues JWT
4. **Tests de integridad:** Verificar que FK y constraints funcionan
5. **Tests de paginación:** Cuando la agregues

---

**Status:** ✅ **TODOS LOS ENDPOINTS LISTOS PARA TESTING**

¡Diviértete probando! 🚀
