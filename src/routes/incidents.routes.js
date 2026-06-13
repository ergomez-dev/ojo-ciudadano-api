const express = require('express');
const router = express.Router();
const incidentsController = require('../controllers/incidents.controller');

// POST /api/incidents - Crear incidente
router.post('/', incidentsController.createIncident);

// GET /api/incidents - Obtener incidentes (con filtros y búsqueda por radio)
router.get('/', incidentsController.getIncidents);

// GET /api/incidents/stats/by-type - Estadísticas por tipo
router.get('/stats/by-type', incidentsController.getStatsByType);

// GET /api/incidents/hotspots/zones - Zonas de calor
router.get('/hotspots/zones', incidentsController.getHotZones);

// GET /api/incidents/:id - Obtener detalle de un incidente
router.get('/:id', incidentsController.getIncidentById);

// POST /api/incidents/:id/assign - Asignar a agente
router.post('/:id/assign', incidentsController.assignIncident);

// POST /api/incidents/:id/resolve - Resolver incidente
router.post('/:id/resolve', incidentsController.resolveIncident);

// PUT /api/incidents/:id - Actualizar estado/prioridad
router.put('/:id', incidentsController.updateIncident);

// DELETE /api/incidents/:id - Borrar incidente
router.delete('/:id', incidentsController.deleteIncident);

module.exports = router;
