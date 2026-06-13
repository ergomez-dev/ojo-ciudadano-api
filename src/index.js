require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Importar rutas
const uploadRoutes = require('./routes/upload.routes');
const incidentsRoutes = require('./routes/incidents.routes');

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
  console.log('║  🚀 GeoFix API iniciado correctamente  ║');
  console.log(`║  🌍 http://localhost:${PORT}${' '.repeat(25 - PORT.toString().length)} ║`);
  console.log('║  📡 Modo: ' + (process.env.NODE_ENV || 'development').padEnd(29) + ' ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
});
