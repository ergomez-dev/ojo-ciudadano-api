const express = require('express');
const router = express.Router();
const incidentsController = require('../controllers/incidents.controller');

// POST /api/incidents - Crear incidente
router.post('/', incidentsController.createIncident);

// GET /api/incidents - Obtener incidentes por zona (query params: lat, lng, radius)
router.get('/', incidentsController.getIncidentsByRadius);

// GET /api/incidents/:id - Obtener detalle de un incidente
router.get('/:id', incidentsController.getIncidentById);

// PUT /api/incidents/:id - Actualizar estado/prioridad
router.put('/:id', incidentsController.updateIncident);

// DELETE /api/incidents/:id - Borrar incidente
router.delete('/:id', incidentsController.deleteIncident);

module.exports = router;
