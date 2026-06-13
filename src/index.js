require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Importar rutas
const uploadRoutes = require('./routes/upload.routes');
const incidentsRoutes = require('./routes/incidents.routes');
const usersRoutes = require('./routes/users.routes');
const incidentTypesRoutes = require('./routes/incident-types.routes');
const agentSpecializationsRoutes = require('./routes/agent-specializations.routes');

// Importar middleware de errores
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// ====== MIDDLEWARE ======
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (carpeta uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ====== RUTAS API ======
app.use('/api/upload', uploadRoutes);
app.use('/api/incidents', incidentsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/incident-types', incidentTypesRoutes);
app.use('/api/agent-specializations', agentSpecializationsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// ====== MANEJO DE ERRORES ======
app.use(errorHandler);

// Iniciar servidor
app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════╗');
  console.log('║  🚀 GeoFix API v2.0 iniciado          ║');
  console.log(`║  🌍 http://localhost:${PORT}${' '.repeat(25 - PORT.toString().length)} ║`);
  console.log('║  📡 Modo: ' + (process.env.NODE_ENV || 'development').padEnd(29) + ' ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  console.log('📍 Endpoints disponibles:');
  console.log('   POST   /api/upload');
  console.log('   POST   /api/incidents');
  console.log('   GET    /api/incidents (con filtros)');
  console.log('   GET    /api/incidents/:id');
  console.log('   PUT    /api/incidents/:id');
  console.log('   DELETE /api/incidents/:id');
  console.log('   GET    /api/incidents/stats/by-type');
  console.log('   GET    /api/incidents/hotspots/zones');
  console.log('   POST   /api/users');
  console.log('   GET    /api/users');
  console.log('   GET    /api/users/:id');
  console.log('   PUT    /api/users/:id');
  console.log('   DELETE /api/users/:id');
  console.log('   POST   /api/incident-types');
  console.log('   GET    /api/incident-types');
  console.log('   GET    /api/incident-types/:id');
  console.log('   PUT    /api/incident-types/:id');
  console.log('   DELETE /api/incident-types/:id');
  console.log('');
});
