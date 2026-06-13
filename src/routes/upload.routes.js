const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const upload = require('../middleware/upload.middleware');

// POST /api/upload - Subir imagen
router.post('/', upload.single('foto'), uploadController.uploadImage);

module.exports = router;
