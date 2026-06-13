const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');

// POST /api/users - Crear usuario
router.post('/', usersController.createUser);

// GET /api/users - Listar usuarios
router.get('/', usersController.getUsers);

// GET /api/users/:id - Obtener usuario por ID
router.get('/:id', usersController.getUserById);

// PUT /api/users/:id - Actualizar usuario
router.put('/:id', usersController.updateUser);

// DELETE /api/users/:id - Eliminar usuario
router.delete('/:id', usersController.deleteUser);

module.exports = router;
