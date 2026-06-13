const AgentSpecialization = require('../models/AgentSpecialization');
const User = require('../models/User');
const IncidentType = require('../models/IncidentType');

const agentSpecializationsController = {
  // POST /api/agent-specializations - Asignar especialidad a agente
  assignSpecialization: async (req, res) => {
    try {
      const { userId, typeId } = req.body;

      if (!userId || !typeId) {
        return res.status(400).json({
          status: 'error',
          message: 'Faltan campos requeridos: userId, typeId',
        });
      }

      // Verificar que el usuario existe y es agente
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'Usuario no encontrado',
        });
      }

      if (user.role !== 'agent' && user.role !== 'admin') {
        return res.status(400).json({
          status: 'error',
          message: 'Solo agentes o administradores pueden tener especializaciones',
        });
      }

      // Verificar que el tipo existe
      const type = await IncidentType.findById(typeId);
      if (!type) {
        return res.status(404).json({
          status: 'error',
          message: 'Tipo de incidente no encontrado',
        });
      }

      // Asignar especialización
      const spec = await AgentSpecialization.assign(userId, typeId);

      res.status(201).json({
        status: 'success',
        message: 'Especialización asignada correctamente',
        data: spec,
      });
    } catch (error) {
      console.error('Error en assignSpecialization:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al asignar especialización',
        error: error.message,
      });
    }
  },

  // GET /api/agent-specializations - Listar todas las especializaciones
  getSpecializations: async (req, res) => {
    try {
      const { userId, typeId, onlyActive = true } = req.query;

      if (userId) {
        // Listar especialidades de un agente
        const specs = await AgentSpecialization.findByAgentId(userId);
        return res.json({
          status: 'success',
          data: specs,
          count: specs.length,
        });
      }

      if (typeId) {
        // Listar agentes que pueden resolver un tipo
        const specs = await AgentSpecialization.findByTypeId(typeId);
        return res.json({
          status: 'success',
          data: specs,
          count: specs.length,
        });
      }

      // Listar todas
      const specs = await AgentSpecialization.findAll(onlyActive === 'true');

      res.json({
        status: 'success',
        data: specs,
        count: specs.length,
      });
    } catch (error) {
      console.error('Error en getSpecializations:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener especializaciones',
        error: error.message,
      });
    }
  },

  // GET /api/agent-specializations/:id - Obtener especialización por ID
  getSpecializationById: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const spec = await AgentSpecialization.findById(id);

      if (!spec) {
        return res.status(404).json({
          status: 'error',
          message: 'Especialización no encontrada',
        });
      }

      res.json({
        status: 'success',
        data: spec,
      });
    } catch (error) {
      console.error('Error en getSpecializationById:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener especialización',
        error: error.message,
      });
    }
  },

  // PUT /api/agent-specializations/:id/revoke - Revocar especialización
  revokeSpecialization: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const spec = await AgentSpecialization.revoke(id);

      if (!spec) {
        return res.status(404).json({
          status: 'error',
          message: 'Especialización no encontrada',
        });
      }

      res.json({
        status: 'success',
        message: 'Especialización revocada',
        data: spec,
      });
    } catch (error) {
      console.error('Error en revokeSpecialization:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al revocar especialización',
        error: error.message,
      });
    }
  },

  // PUT /api/agent-specializations/:id/activate - Activar especialización
  activateSpecialization: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const spec = await AgentSpecialization.activate(id);

      if (!spec) {
        return res.status(404).json({
          status: 'error',
          message: 'Especialización no encontrada',
        });
      }

      res.json({
        status: 'success',
        message: 'Especialización activada',
        data: spec,
      });
    } catch (error) {
      console.error('Error en activateSpecialization:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al activar especialización',
        error: error.message,
      });
    }
  },

  // DELETE /api/agent-specializations/:id - Eliminar especialización
  deleteSpecialization: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const result = await AgentSpecialization.delete(id);

      if (!result) {
        return res.status(404).json({
          status: 'error',
          message: 'Especialización no encontrada',
        });
      }

      res.json({
        status: 'success',
        message: 'Especialización eliminada correctamente',
        data: { id: result.id },
      });
    } catch (error) {
      console.error('Error en deleteSpecialization:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al eliminar especialización',
        error: error.message,
      });
    }
  },

  // GET /api/agent-specializations/agent/:agentId/incidents - Incidentes que puede resolver un agente
  getAssignableIncidents: async (req, res) => {
    try {
      const { agentId } = req.params;

      if (!agentId || isNaN(agentId)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID de agente inválido',
        });
      }

      // Verificar que el agente existe
      const user = await User.findById(agentId);
      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'Agente no encontrado',
        });
      }

      const incidents = await AgentSpecialization.getAssignableIncidents(agentId);

      res.json({
        status: 'success',
        data: incidents,
        count: incidents.length,
        agent: {
          id: user.id,
          name: user.full_name,
          email: user.email,
        },
      });
    } catch (error) {
      console.error('Error en getAssignableIncidents:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener incidentes',
        error: error.message,
      });
    }
  },
};

module.exports = agentSpecializationsController;
