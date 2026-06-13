# 📚 Guía de Uso de Modelos

Este documento explica cómo usar cada modelo y sus métodos principales.

## 🏛️ Modelo `User`

### Crear usuario

```javascript
const User = require('./models/User');

const newUser = await User.create('juan@example.com', 'Juan Pérez', 'citizen');
// Retorna: { id: 1, email, full_name, role, created_at }
```

### Buscar usuario

```javascript
// Por ID
const user = await User.findById(1);

// Por email
const userByEmail = await User.findByEmail('juan@example.com');

// Listar todos (con filtro opcional)
const citizens = await User.findAll('citizen');
const allUsers = await User.findAll();
```

### Actualizar usuario

```javascript
const updated = await User.update(1, {
  fullName: 'Juan Carlos Pérez',
  role: 'agent'
});
```

### Eliminar usuario

```javascript
await User.delete(1);
```

---

## 🏷️ Modelo `IncidentType`

### Crear tipo

```javascript
const IncidentType = require('./models/IncidentType');

const type = await IncidentType.create(
  'Bache',                // name
  'Infraestructura',      // category
  3,                      // weight (importancia para mapa de calor)
  'Agujero en la calle'   // description (opcional)
);
```

### Listar tipos

```javascript
// Todos
const allTypes = await IncidentType.findAll();
// Retorna ordenado por: weight DESC, name ASC

// Por categoría
const infrastructure = await IncidentType.findByCategory('Infraestructura');

// Por ID
const type = await IncidentType.findById(1);

// Por nombre
const byName = await IncidentType.findByName('Bache');
```

### Actualizar tipo

```javascript
const updated = await IncidentType.update(1, {
  weight: 5,
  category: 'Seguridad'
});
```

---

## 🚨 Modelo `Incident`

### Crear incidente

```javascript
const Incident = require('./models/Incident');

const incident = await Incident.create({
  userId: 1,                    // Quién reporta
  typeId: 1,                    // Qué es (Bache, etc)
  title: 'Bache peligroso',
  description: 'Hay un bache grande en la esquina',
  latitude: 4.7110,
  longitude: -74.0721,
  priority: 'high',             // Opcional: low|medium|high
  photoFilename: 'incident_1718291234567.jpg'  // Opcional
});
// Retorna: { id, user_id, type_id, title, ..., status: 'pending', ... }
```

### Buscar incidente

```javascript
// Por ID (con datos completos: usuario, tipo, etc)
const fullIncident = await Incident.findById(1);
// Retorna: { id, title, latitude, longitude, reporter_email, incident_type_name, ... }

// Listar con filtros
const incidents = await Incident.findAll({
  status: 'pending',
  priority: 'high',
  typeId: 1,
  userId: 2,
  limit: 20,
  offset: 0
});

// 🌍 BÚSQUEDA POR RADIO (sin PostGIS)
const nearby = await Incident.findByRadius(
  4.7110,    // centerLat
  -74.0721,  // centerLng
  500,       // radiusMeters
  { status: 'pending' }  // filtros opcionales
);
// Retorna: Array ordenado por distance_m + con campo distance_m agregado
```

### Actualizar incidente

```javascript
// Actualizar múltiples campos
const updated = await Incident.update(1, {
  status: 'in_progress',
  priority: 'low',
  assignedTo: 5,        // ID del agente que lo asigna
  reviewedBy: 3,        // ID del agente que lo revisa
  description: 'Nueva descripción'
});

// Solo cambiar estado (con auditoría)
const statusUpdate = await Incident.updateStatus(
  1,                // incidentId
  'resolved',       // nuevo status
  3                 // reviewedById (quién aprobó)
);

// Asignar a un agente
const assigned = await Incident.assign(1, 5);
// Retorna: { id, assigned_to, updated_at }
```

### Eliminar

```javascript
await Incident.delete(1);
```

### Estadísticas

```javascript
// Contar por tipo
const stats = await Incident.getStatsByType();
// Retorna: [ 
//   { id, name, count, pending, in_progress, resolved },
//   ...
// ]

// Zonas de calor
const hotZones = await Incident.getHotZones(10);
// Retorna: [
//   { lat_zone, lng_zone, incident_count, heat_score },
//   ...
// ]
```

---

## 🌍 Utilidades Geográficas

### Calcular distancia entre dos puntos

```javascript
const geo = require('./utils/geo');

const distanceMeters = geo.calculateDistance(
  4.7110,   // lat1
  -74.0721, // lon1
  4.7120,   // lat2
  -74.0730  // lon2
);
// Retorna: 1234.56 (distancia en metros)
```

### Validar coordenadas

```javascript
const isValid = geo.isValidCoordinates(4.7110, -74.0721);
// Retorna: true o false
```

### Obtener bounding box

```javascript
const box = geo.getBoundingBox(4.7110, -74.0721, 500);
// Retorna: {
//   minLat: 4.706...,
//   maxLat: 4.716...,
//   minLng: -74.077...,
//   maxLng: -74.067...
// }
```

---

## 📝 Ejemplo Completo: Reportar un Incidente

```javascript
const User = require('./models/User');
const Incident = require('./models/Incident');
const IncidentType = require('./models/IncidentType');

async function reportIncident() {
  try {
    // 1. Verificar que el usuario existe
    const user = await User.findById(1);
    if (!user) throw new Error('Usuario no encontrado');

    // 2. Obtener el tipo de incidente
    const type = await IncidentType.findByName('Bache');
    if (!type) throw new Error('Tipo no encontrado');

    // 3. Crear el incidente
    const incident = await Incident.create({
      userId: 1,
      typeId: type.id,
      title: 'Bache calle 45',
      description: 'Grande y peligroso',
      latitude: 4.7110,
      longitude: -74.0721,
      priority: 'high',
      photoFilename: 'incident_1718291234567.jpg'
    });

    console.log('Incidente creado:', incident.id);

    // 4. Buscar incidentes cercanos
    const nearby = await Incident.findByRadius(4.7110, -74.0721, 1000, {
      status: 'pending'
    });

    console.log(`Hay ${nearby.length} incidentes pendientes en 1km`);
    nearby.forEach(inc => {
      console.log(`- ${inc.title} (${inc.distance_m.toFixed(0)}m)`);
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}
```

---

## 🔄 Ciclo de Vida de un Incidente

```
1. CREAR (status: 'pending')
   ↓
2. REVISAR (cambiar a 'reviewed', agregar reviewed_by)
   ↓
3. ASIGNAR (agregar assigned_to a un agente)
   ↓
4. EN PROGRESO (cambiar a 'in_progress')
   ↓
5. RESOLVER (cambiar a 'resolved')
```

---

## ⚠️ Validaciones Incluidas

- **Coordenadas:** -90 ≤ lat ≤ 90, -180 ≤ lng ≤ 180
- **Estados:** pending, reviewed, in_progress, resolved
- **Prioridades:** low, medium, high
- **Roles:** citizen, agent, admin
- **Email:** UNIQUE en tabla users

---

## 🚀 Próximos Pasos

1. Crear controllers que usen estos modelos
2. Crear rutas que llamen a los controllers
3. Actualizar endpoints según nuevas tablas
4. Agregar validación con `body()` de express-validator
5. Implementar autenticación JWT (cuando sea necesario)
