const PORT = process.env.PORT || 3000;

const uploadController = {
  // POST /api/upload - Subir imagen de incidente
  uploadImage: (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No se envió ningún archivo',
        });
      }

      const photoUrl = `/uploads/${req.file.filename}`;

      res.status(201).json({
        status: 'success',
        message: 'Imagen subida correctamente',
        data: {
          photo_url: photoUrl,
          filename: req.file.filename,
        },
      });
    } catch (error) {
      console.error('Error en upload:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al subir imagen',
      });
    }
  },
};

module.exports = uploadController;
