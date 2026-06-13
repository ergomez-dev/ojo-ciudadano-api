const express = require('express');
const router = express.Router();
const incidentTypesController = require('../controllers/incident-types.controller');

// POST /api/incident-types - Crear tipo
router.post('/', incidentTypesController.createType);

// GET /api/incident-types - Listar tipos
router.get('/', incidentTypesController.getTypes);

// GET /api/incident-types/:id - Obtener tipo por ID
router.get('/:id', incidentTypesController.getTypeById);

// PUT /api/incident-types/:id - Actualizar tipo
router.put('/:id', incidentTypesController.updateType);

// DELETE /api/incident-types/:id - Eliminar tipo
router.delete('/:id', incidentTypesController.deleteType);

module.exports = router;
