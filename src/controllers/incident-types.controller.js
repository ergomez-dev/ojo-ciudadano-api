const IncidentType = require('../models/IncidentType');

const incidentTypesController = {
  // POST /api/incident-types - Crear tipo
  createType: async (req, res) => {
    try {
      const { name, category, weight = 1, description } = req.body;

      if (!name) {
        return res.status(400).json({
          status: 'error',
          message: 'El campo name es requerido',
        });
      }

      // Verificar que el nombre no exista
      const existing = await IncidentType.findByName(name);
      if (existing) {
        return res.status(409).json({
          status: 'error',
          message: 'Ya existe un tipo con ese nombre',
        });
      }

      const type = await IncidentType.create(name, category, weight, description);

      res.status(201).json({
        status: 'success',
        message: 'Tipo creado correctamente',
        data: type,
      });
    } catch (error) {
      console.error('Error en createType:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al crear tipo',
        error: error.message,
      });
    }
  },

  // GET /api/incident-types/:id - Obtener tipo por ID
  getTypeById: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const type = await IncidentType.findById(id);

      if (!type) {
        return res.status(404).json({
          status: 'error',
          message: 'Tipo no encontrado',
        });
      }

      res.json({
        status: 'success',
        data: type,
      });
    } catch (error) {
      console.error('Error en getTypeById:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener tipo',
        error: error.message,
      });
    }
  },

  // GET /api/incident-types - Listar tipos
  getTypes: async (req, res) => {
    try {
      const { category } = req.query;

      let types;
      if (category) {
        types = await IncidentType.findByCategory(category);
      } else {
        types = await IncidentType.findAll();
      }

      res.json({
        status: 'success',
        data: types,
        count: types.length,
      });
    } catch (error) {
      console.error('Error en getTypes:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener tipos',
        error: error.message,
      });
    }
  },

  // PUT /api/incident-types/:id - Actualizar tipo
  updateType: async (req, res) => {
    try {
      const { id } = req.params;
      const { name, category, weight, description } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      // Verificar que el tipo existe
      const type = await IncidentType.findById(id);
      if (!type) {
        return res.status(404).json({
          status: 'error',
          message: 'Tipo no encontrado',
        });
      }

      // Si se cambia el nombre, verificar que no exista otro con ese nombre
      if (name && name !== type.name) {
        const existing = await IncidentType.findByName(name);
        if (existing) {
          return res.status(409).json({
            status: 'error',
            message: 'Ya existe un tipo con ese nombre',
          });
        }
      }

      const updated = await IncidentType.update(id, {
        name,
        category,
        weight,
        description,
      });

      res.json({
        status: 'success',
        message: 'Tipo actualizado',
        data: updated,
      });
    } catch (error) {
      console.error('Error en updateType:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al actualizar tipo',
        error: error.message,
      });
    }
  },

  // DELETE /api/incident-types/:id - Eliminar tipo
  deleteType: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const result = await IncidentType.delete(id);

      if (!result) {
        return res.status(404).json({
          status: 'error',
          message: 'Tipo no encontrado',
        });
      }

      res.json({
        status: 'success',
        message: 'Tipo eliminado correctamente',
        data: { id: result.id },
      });
    } catch (error) {
      console.error('Error en deleteType:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al eliminar tipo',
        error: error.message,
      });
    }
  },
};

module.exports = incidentTypesController;
