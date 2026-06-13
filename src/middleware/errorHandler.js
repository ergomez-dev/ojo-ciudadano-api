// Middleware global para manejo de errores
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  // Errores de multer
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      status: 'error',
      message: 'Archivo demasiado grande',
    });
  }

  if (err.code === 'LIMIT_PART_COUNT') {
    return res.status(400).json({
      status: 'error',
      message: 'Demasiados archivos',
    });
  }

  // Errores de validación de multer
  if (err.message.includes('Solo se permiten imágenes')) {
    return res.status(400).json({
      status: 'error',
      message: err.message,
    });
  }

  // Errores de base de datos
  if (err.code && err.code.startsWith('4') || err.code === 'ECONNREFUSED') {
    return res.status(500).json({
      status: 'error',
      message: 'Error de conexión a base de datos',
    });
  }

  // Errores genéricos
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Error interno del servidor',
  });
};

module.exports = errorHandler;
