const pool = require('../config/db');

const incidentsController = {
  // POST /api/incidents - Crear nuevo reporte
  createIncident: async (req, res) => {
    try {
      const { title, type, lat, lng, photo_url, description } = req.body;

      // Validaciones básicas
      if (!title || !type || lat === undefined || lng === undefined || !photo_url) {
        return res.status(400).json({
          status: 'error',
          message: 'Faltan campos requeridos: title, type, lat, lng, photo_url',
        });
      }

      // Validar que lat y lng sean números en rangos válidos
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);

      if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({
          status: 'error',
          message: 'lat y lng deben ser números válidos',
        });
      }

      if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        return res.status(400).json({
          status: 'error',
          message: 'Coordenadas fuera de rango: lat [-90, 90], lng [-180, 180]',
        });
      }

      // Insertar en DB usando ST_SetSRID para crear punto geoespacial
      // ST_MakePoint recibe (longitude, latitude) - IMPORTANTE: lng ANTES que lat
      const query = `
        INSERT INTO incidents (title, type, lat, lng, photo_url, description, location)
        VALUES ($1, $2, $3, $4, $5, $6, ST_SetSRID(ST_MakePoint($4, $3), 4326)::geography)
        RETURNING id, title, type, lat, lng, photo_url, status, priority, created_at;
      `;

      const result = await pool.query(query, [
        title,
        type,
        latitude,
        longitude,
        photo_url,
        description || null,
      ]);

      const incident = result.rows[0];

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

  // GET /api/incidents - Obtener incidentes por zona (radio)
  getIncidentsByRadius: async (req, res) => {
    try {
      const { lat, lng, radius } = req.query;

      // Validaciones
      if (lat === undefined || lng === undefined || radius === undefined) {
        return res.status(400).json({
          status: 'error',
          message: 'Faltan parámetros query: lat, lng, radius (en metros)',
        });
      }

      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      const radiusMeters = parseFloat(radius);

      if (isNaN(latitude) || isNaN(longitude) || isNaN(radiusMeters)) {
        return res.status(400).json({
          status: 'error',
          message: 'Los parámetros deben ser números válidos',
        });
      }

      if (radiusMeters <= 0) {
        return res.status(400).json({
          status: 'error',
          message: 'El radio debe ser mayor a 0 metros',
        });
      }

      // Consulta geoespacial: ST_DWithin para filtrar por radio en metros
      // ST_DWithin compara dos geografías y devuelve true si están a distancia <= radius
      const query = `
        SELECT 
          id, 
          title, 
          type, 
          lat, 
          lng, 
          photo_url, 
          description,
          status,
          priority,
          created_at,
          ST_Distance(location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) AS distance_m
        FROM incidents
        WHERE ST_DWithin(
          location,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
          $3
        )
        ORDER BY distance_m ASC, created_at DESC;
      `;

      const result = await pool.query(query, [longitude, latitude, radiusMeters]);

      res.json({
        status: 'success',
        data: result.rows,
        count: result.rows.length,
        search: {
          center: { lat: latitude, lng: longitude },
          radius_m: radiusMeters,
        },
      });
    } catch (error) {
      console.error('Error en getIncidentsByRadius:', error);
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

      const query = `
        SELECT id, title, type, lat, lng, photo_url, description, status, priority, created_at
        FROM incidents
        WHERE id = $1;
      `;

      const result = await pool.query(query, [id]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      res.json({
        status: 'success',
        data: result.rows[0],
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

  // PUT /api/incidents/:id - Actualizar estado/prioridad
  updateIncident: async (req, res) => {
    try {
      const { id } = req.params;
      const { status, priority } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      // Valores permitidos
      const validStatuses = ['new', 'in_progress', 'resolved', 'archived'];
      const validPriorities = ['low', 'medium', 'high', 'critical'];

      // Construir query dinámicamente según qué campos se envíen
      let updates = [];
      let values = [];
      let paramCount = 1;

      if (status !== undefined) {
        if (!validStatuses.includes(status)) {
          return res.status(400).json({
            status: 'error',
            message: `Status inválido. Valores permitidos: ${validStatuses.join(', ')}`,
          });
        }
        updates.push(`status = $${paramCount}`);
        values.push(status);
        paramCount++;
      }

      if (priority !== undefined) {
        if (!validPriorities.includes(priority)) {
          return res.status(400).json({
            status: 'error',
            message: `Priority inválida. Valores permitidos: ${validPriorities.join(', ')}`,
          });
        }
        updates.push(`priority = $${paramCount}`);
        values.push(priority);
        paramCount++;
      }

      if (updates.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: 'No hay campos para actualizar',
        });
      }

      values.push(id);

      const query = `
        UPDATE incidents
        SET ${updates.join(', ')}, updated_at = NOW()
        WHERE id = $${paramCount}
        RETURNING id, title, type, lat, lng, photo_url, status, priority, updated_at;
      `;

      const result = await pool.query(query, values);

      if (result.rows.length === 0) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      res.json({
        status: 'success',
        message: 'Incidente actualizado',
        data: result.rows[0],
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

  // DELETE /api/incidents/:id - Borrar reporte
  deleteIncident: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const query = `
        DELETE FROM incidents
        WHERE id = $1
        RETURNING id;
      `;

      const result = await pool.query(query, [id]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          status: 'error',
          message: 'Incidente no encontrado',
        });
      }

      res.json({
        status: 'success',
        message: 'Incidente eliminado correctamente',
        data: { id: result.rows[0].id },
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
};

module.exports = incidentsController;
