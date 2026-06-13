const Incident = require('../models/Incident');
const IncidentType = require('../models/IncidentType');
const User = require('../models/User');
const { isValidCoordinates } = require('../utils/geo');

const incidentsController = {
  // POST /api/incidents - Crear nuevo reporte
  createIncident: async (req, res) => {
    try {
      const { userId, typeId, title, description, latitude, longitude, priority, photoFilename } = req.body;

      // Validaciones básicas
      if (!userId || !typeId || !title || latitude === undefined || longitude === undefined) {
        return res.status(400).json({
          status: 'error',
          message: 'Faltan campos requeridos: userId, typeId, title, latitude, longitude',
        });
      }

      // Validar coordenadas
      if (!isValidCoordinates(latitude, longitude)) {
        return res.status(400).json({
          status: 'error',
          message: 'Coordenadas inválidas',
        });
      }

      // Verificar que el usuario existe
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'Usuario no encontrado',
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

      // Crear incidente
      const incident = await Incident.create({
        userId,
        typeId,
        title,
        description: description || null,
        latitude,
        longitude,
        priority: priority || 'medium',
        photoFilename: photoFilename || null,
      });

      res.status(201).json({
        status: 'success',
        message: 'Incidente creado correctamente',
        data: incident,
      });
    } catch (error) {
      console.error('Error en createIncident:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al crear incidente',
        error: error.message,
      });
    }
  },

  // GET /api/incidents - Obtener incidentes (con filtros y búsqueda por radio)
  getIncidents: async (req, res) => {
    try {
      const { lat, lng, radius, status, priority, typeId, userId, assignedAgentId, limit = 50, offset = 0 } = req.query;

      // Si hay búsqueda por radio
      if (lat !== undefined && lng !== undefined && radius !== undefined) {
        const centerLat = parseFloat(lat);
        const centerLng = parseFloat(lng);
        const radiusMeters = parseFloat(radius);

        if (isNaN(centerLat) || isNaN(centerLng) || isNaN(radiusMeters)) {
          return res.status(400).json({
            status: 'error',
            message: 'Los parámetros lat, lng, radius deben ser números válidos',
          });
        }

        if (!isValidCoordinates(centerLat, centerLng)) {
          return res.status(400).json({
            status: 'error',
            message: 'Coordenadas de búsqueda inválidas',
          });
        }

        if (radiusMeters <= 0) {
          return res.status(400).json({
            status: 'error',
            message: 'El radio debe ser mayor a 0 metros',
          });
        }

        // Búsqueda por radio (sin PostGIS, usa Haversine)
        const incidents = await Incident.findByRadius(
          centerLat,
          centerLng,
          radiusMeters,
          { status, priority, typeId, userId, assignedAgentId }
        );

        return res.json({
          status: 'success',
          data: incidents,
          count: incidents.length,
          search: {
            center: { lat: centerLat, lng: centerLng },
            radius_m: radiusMeters,
          },
        });
      }

      // Búsqueda normal (sin radio)
      const incidents = await Incident.findAll({
        status,
        priority,
        typeId,
        userId,
        assignedAgentId,
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      res.json({
        status: 'success',
        data: incidents,
        count: incidents.length,
      });
    } catch (error) {
      console.error('Error en getIncidents:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener incidentes',
        error: error.message,
      });
    }
  },

  // GET /api/incidents/:id - Obtener incidente por ID
  getIncidentById: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const incident = await Incident.findById(id);

      if (!incident) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      res.json({
        status: 'success',
        data: incident,
      });
    } catch (error) {
      console.error('Error en getIncidentById:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener incidente',
        error: error.message,
      });
    }
  },

  // PUT /api/incidents/:id - Actualizar incidente
  updateIncident: async (req, res) => {
    try {
      const { id } = req.params;
      const { 
        status, 
        priority, 
        assignedAgentId, 
        solvedById,
        resolutionNotes,
        reviewedBy, 
        description 
      } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      // Validar enums
      const validStatuses = ['pending', 'reviewed', 'in_progress', 'resolved'];
      const validPriorities = ['low', 'medium', 'high'];

      if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
          status: 'error',
          message: `Status inválido. Valores permitidos: ${validStatuses.join(', ')}`,
        });
      }

      if (priority && !validPriorities.includes(priority)) {
        return res.status(400).json({
          status: 'error',
          message: `Priority inválida. Valores permitidos: ${validPriorities.join(', ')}`,
        });
      }

      // Verificar que el incidente existe
      const incident = await Incident.findById(id);
      if (!incident) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      // Actualizar
      const updated = await Incident.update(id, {
        status,
        priority,
        assignedAgentId,
        solvedById,
        resolutionNotes,
        reviewedBy,
        description,
      });

      res.json({
        status: 'success',
        message: 'Incidente actualizado',
        data: updated,
      });
    } catch (error) {
      console.error('Error en updateIncident:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al actualizar incidente',
        error: error.message,
      });
    }
  },

  // DELETE /api/incidents/:id - Eliminar incidente
  deleteIncident: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const result = await Incident.delete(id);

      if (!result) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      res.json({
        status: 'success',
        message: 'Incidente eliminado correctamente',
        data: { id: result.id },
      });
    } catch (error) {
      console.error('Error en deleteIncident:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al eliminar incidente',
        error: error.message,
      });
    }
  },

  // GET /api/incidents/stats/by-type - Estadísticas por tipo
  getStatsByType: async (req, res) => {
    try {
      const stats = await Incident.getStatsByType();

      res.json({
        status: 'success',
        data: stats,
      });
    } catch (error) {
      console.error('Error en getStatsByType:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener estadísticas',
        error: error.message,
      });
    }
  },

  // GET /api/incidents/hotspots/zones - Zonas de calor
  getHotZones: async (req, res) => {
    try {
      const { limit = 10 } = req.query;
      const hotZones = await Incident.getHotZones(parseInt(limit));

      res.json({
        status: 'success',
        data: hotZones,
        message: 'Zonas con mayor concentración de incidentes sin resolver',
      });
    } catch (error) {
      console.error('Error en getHotZones:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener zonas de calor',
        error: error.message,
      });
    }
  },

  // POST /api/incidents/:id/assign - Asignar a agente
  assignIncident: async (req, res) => {
    try {
      const { id } = req.params;
      const { agentId } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      if (!agentId) {
        return res.status(400).json({
          status: 'error',
          message: 'agentId es requerido',
        });
      }

      // Verificar que el incidente existe
      const incident = await Incident.findById(id);
      if (!incident) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      // Verificar que el agente existe
      const agent = await User.findById(agentId);
      if (!agent) {
        return res.status(404).json({
          status: 'error',
          message: 'Agente no encontrado',
        });
      }

      // Asignar
      const result = await Incident.assignToAgent(id, agentId);

      res.json({
        status: 'success',
        message: 'Incidente asignado correctamente',
        data: result,
      });
    } catch (error) {
      console.error('Error en assignIncident:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al asignar incidente',
        error: error.message,
      });
    }
  },

  // POST /api/incidents/:id/resolve - Resolver incidente
  resolveIncident: async (req, res) => {
    try {
      const { id } = req.params;
      const { solvedById, resolutionNotes } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      if (!solvedById) {
        return res.status(400).json({
          status: 'error',
          message: 'solvedById es requerido',
        });
      }

      // Verificar que el incidente existe
      const incident = await Incident.findById(id);
      if (!incident) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      // Verificar que quien resuelve existe
      const resolver = await User.findById(solvedById);
      if (!resolver) {
        return res.status(404).json({
          status: 'error',
          message: 'Usuario que resuelve no encontrado',
        });
      }

      // Resolver
      const result = await Incident.resolve(id, solvedById, resolutionNotes || null);

      res.json({
        status: 'success',
        message: 'Incidente resuelto correctamente',
        data: result,
      });
    } catch (error) {
      console.error('Error en resolveIncident:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al resolver incidente',
        error: error.message,
      });
    }
  },
};

module.exports = incidentsController;
