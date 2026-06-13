const express = require('express');
const router = express.Router();
const agentSpecializationsController = require('../controllers/agent-specializations.controller');

// POST /api/agent-specializations - Asignar especialidad
router.post('/', agentSpecializationsController.assignSpecialization);

// GET /api/agent-specializations - Listar especializaciones
router.get('/', agentSpecializationsController.getSpecializations);

// GET /api/agent-specializations/:id - Obtener por ID
router.get('/:id', agentSpecializationsController.getSpecializationById);

// GET /api/agent-specializations/agent/:agentId/incidents - Incidentes asignables
router.get('/agent/:agentId/incidents', agentSpecializationsController.getAssignableIncidents);

// PUT /api/agent-specializations/:id/revoke - Revocar
router.put('/:id/revoke', agentSpecializationsController.revokeSpecialization);

// PUT /api/agent-specializations/:id/activate - Activar
router.put('/:id/activate', agentSpecializationsController.activateSpecialization);

// DELETE /api/agent-specializations/:id - Eliminar
router.delete('/:id', agentSpecializationsController.deleteSpecialization);

module.exports = router;
