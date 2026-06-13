# 📝 Cambios v2.1 - Sistema de Especialidades de Agentes

## Resumen

Se ha implementado un sistema completo de especialización de agentes que permite:
- Asignar tipos de incidentes a agentes específicos
- Rastrear cuál agente resolvió cada incidente
- Agrupar incidentes resueltos con sus notas de resolución
- Listar incidentes disponibles para que un agente específico resuelva

## 📊 Cambios en la Base de Datos

### Nueva tabla: `agent_specializations`

```sql
CREATE TABLE agent_specializations (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type_id INT NOT NULL REFERENCES incident_types(id) ON DELETE CASCADE,
    activo BOOLEAN DEFAULT TRUE,
    fecha_asignacion TIMESTAMP DEFAULT NOW(),
    CONSTRAINT unique_agent_type UNIQUE(user_id, type_id)
);
```

**Índices agregados:**
- `idx_spec_user` - Búsqueda de especialidades por agente
- `idx_spec_type` - Búsqueda de agentes por tipo
- `idx_spec_activo` - Filtrado por estado

**Restricción:**
- `unique_agent_type` - Un agente no puede tener dos veces la misma especialidad

### Nuevas columnas en `incidents`

```sql
ALTER TABLE incidents ADD COLUMN assigned_agent_id INT REFERENCES users(id);
ALTER TABLE incidents ADD COLUMN solved_by_id INT REFERENCES users(id);
ALTER TABLE incidents ADD COLUMN resolution_notes TEXT;
ALTER TABLE incidents ADD COLUMN resolved_at TIMESTAMP;
```

**Cambio de campo:**
- `assigned_to` → `assigned_agent_id` (nombre más descriptivo)

**Nuevos índices:**
- `idx_incidents_assigned` - Búsqueda rápida de incidentes asignados a agente
- `idx_incidents_solved` - Búsqueda rápida de incidentes resueltos por agente

## 📁 Archivos Nuevos

### 1. **src/models/AgentSpecialization.js**
Modelo de datos para especialidades de agentes.

**Métodos:**
- `assign(userId, typeId)` - Asignar especialidad
- `findById(id)` - Obtener por ID
- `findByAgentId(userId)` - Listar especialidades de un agente
- `findByTypeId(typeId)` - Listar agentes que pueden resolver un tipo
- `findAll(onlyActive)` - Listar todas las especialidades
- `revoke(id)` - Desactivar especialidad
- `activate(id)` - Activar especialidad
- `delete(id)` - Eliminar especialidad
- `hasSpecialization(userId, typeId)` - Verificar si agente tiene especialidad
- `getAssignableIncidents(agentId)` - Obtener incidentes que puede resolver un agente

### 2. **src/controllers/agent-specializations.controller.js**
Controlador HTTP para especialidades.

**Endpoints:**
- `POST /api/agent-specializations` - Asignar
- `GET /api/agent-specializations` - Listar
- `GET /api/agent-specializations/:id` - Detalle
- `PUT /api/agent-specializations/:id/revoke` - Revocar
- `PUT /api/agent-specializations/:id/activate` - Activar
- `DELETE /api/agent-specializations/:id` - Eliminar
- `GET /api/agent-specializations/agent/:agentId/incidents` - Incidentes asignables

### 3. **src/routes/agent-specializations.routes.js**
Rutas para el controlador de especialidades.

## 🔄 Archivos Modificados

### 1. **init-db.sql**
- Agregada tabla `agent_specializations` con índices
- Documentación actualizada (numeración de secciones)

### 2. **src/models/Incident.js**

**Cambios de campos:**
- `assigned_to` → `assigned_agent_id`

**Nuevos métodos:**
- `assignToAgent(incidentId, agentId)` - Asignar a agente
- `resolve(incidentId, solvedById, resolutionNotes)` - Marcar como resuelto

**Métodos actualizados:**
- `findById()` - Retorna assigned_agent_id, solved_by_id, resolution_notes, resolved_at
- `findAll()` - Filtro por assignedAgentId
- `update()` - Acepta assignedAgentId, solvedById, resolutionNotes, resolved_at
- `getStatsByType()` - Agregación mejorada con estado 'resolved' y tiempo promedio de resolución

### 3. **src/controllers/incidents.controller.js**

**Nuevos métodos:**
- `assignIncident()` - POST /:id/assign
- `resolveIncident()` - POST /:id/resolve

**Métodos actualizados:**
- `getIncidents()` - Filtro por assignedAgentId
- `updateIncident()` - Usa assignedAgentId, solvedById, resolutionNotes

### 4. **src/routes/incidents.routes.js**
- Agregadas rutas: `POST /:id/assign` y `POST /:id/resolve`
- Reordenadas rutas específicas antes de /:id

### 5. **src/index.js**
- Importada ruta de agent-specializations
- Registrada ruta `/api/agent-specializations`

## 🔌 API Endpoints Nuevos

### Especialidades de Agentes

```bash
# Asignar especialidad a agente
POST /api/agent-specializations
{
  "userId": 2,
  "typeId": 3
}

# Listar todas las especialidades
GET /api/agent-specializations

# Listar especialidades de un agente
GET /api/agent-specializations?userId=2

# Listar agentes que pueden resolver un tipo
GET /api/agent-specializations?typeId=3

# Obtener especialidad por ID
GET /api/agent-specializations/1

# Revocar especialidad (desactivar)
PUT /api/agent-specializations/1/revoke

# Activar especialidad
PUT /api/agent-specializations/1/activate

# Eliminar especialidad
DELETE /api/agent-specializations/1

# Obtener incidentes que puede resolver un agente
GET /api/agent-specializations/agent/2/incidents
```

### Incidentes (nuevos endpoints)

```bash
# Asignar incidente a agente
POST /api/incidents/1/assign
{
  "agentId": 2
}

# Resolver incidente
POST /api/incidents/1/resolve
{
  "solvedById": 2,
  "resolutionNotes": "Problema resuelto exitosamente"
}
```

## 🔄 Cambios en Endpoints Existentes

### GET /api/incidents
**Nuevo filtro:**
```bash
# Filtrar por agente asignado
GET /api/incidents?assignedAgentId=2
```

### PUT /api/incidents/:id
**Nuevos campos:**
```json
{
  "assignedAgentId": 2,
  "solvedById": 2,
  "resolutionNotes": "Notas de resolución",
  "status": "resolved"
}
```

## 📊 Estructura de Datos

### Especialización de Agente
```json
{
  "id": 1,
  "user_id": 2,
  "type_id": 3,
  "activo": true,
  "fecha_asignacion": "2024-01-15T10:30:00Z",
  "type_name": "Robo",
  "category": "Crime",
  "weight": 8,
  "full_name": "Juan García",
  "email": "juan@example.com"
}
```

### Incidente Actualizado
```json
{
  "id": 1,
  "user_id": 5,
  "type_id": 3,
  "title": "Robo en la esquina",
  "assigned_agent_id": 2,
  "solved_by_id": 2,
  "resolution_notes": "Caso resuelto",
  "resolved_at": "2024-01-15T14:30:00Z",
  "status": "resolved",
  "assigned_agent_email": "juan@example.com",
  "assigned_agent_name": "Juan García",
  "solved_by_email": "juan@example.com",
  "solved_by_name": "Juan García"
}
```

## ✅ Casos de Uso

### 1. Asignar especialidades a agentes
```bash
# Agente 2 puede resolver robos (tipo 3) y vandalismo (tipo 4)
curl -X POST http://localhost:3000/api/agent-specializations \
  -H "Content-Type: application/json" \
  -d '{"userId": 2, "typeId": 3}'

curl -X POST http://localhost:3000/api/agent-specializations \
  -H "Content-Type: application/json" \
  -d '{"userId": 2, "typeId": 4}'
```

### 2. Asignar incidente a agente
```bash
# Incidente 1 asignado al agente 2
curl -X POST http://localhost:3000/api/incidents/1/assign \
  -H "Content-Type: application/json" \
  -d '{"agentId": 2}'
```

### 3. Resolver incidente
```bash
# El agente 2 resuelve el incidente 1
curl -X POST http://localhost:3000/api/incidents/1/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "solvedById": 2,
    "resolutionNotes": "Caso investigado y resuelto por detenciones"
  }'
```

### 4. Ver incidentes que puede resolver un agente
```bash
# Listar todos los incidentes sin resolver en los que el agente está especializado
curl http://localhost:3000/api/agent-specializations/agent/2/incidents
```

### 5. Ver estadísticas con resolución
```bash
# Incluye tiempo promedio de resolución
curl http://localhost:3000/api/incidents/stats/by-type
```

## 🔐 Validaciones

- Agente debe existir y tener rol 'agent' o 'admin'
- Tipo de incidente debe existir
- No se puede asignar especialidad duplicada (UNIQUE constraint)
- Usuario resolvedor debe existir en BD
- Solo incidentes sin resolver pueden ser asignados a agentes

## 📈 Impacto en Funcionalidad

| Funcionalidad | Estado | Notas |
|---|---|---|
| Reportar incidentes | ✅ Sin cambios | Mismo flujo |
| Asignar a agente | ✅ Mejorado | Ahora requiere especialidad |
| Resolver incidentes | ✅ Nuevo | Permite rastrear quién resolvió |
| Estadísticas | ✅ Mejorado | Incluye tiempo de resolución |
| Búsqueda por radio | ✅ Sin cambios | Funciona igual |

## 🔧 Migración desde v2.0

Si actualizas desde v2.0, ejecuta:

```bash
# Crear tablas nuevas
psql -U postgres -d ojo_ciudadano -f init-db.sql

# Instalar cambios
git pull
npm install

# Reiniciar servidor
npm start
```

## 📝 Próximas Mejoras

- [ ] Validación de especialización antes de asignar (middleware)
- [ ] Auditoria de cambios (quién asignó/resolvió y cuándo)
- [ ] Notificaciones cuando se asigna un incidente
- [ ] Dashboard para agentes
- [ ] Métricas de performance por agente
