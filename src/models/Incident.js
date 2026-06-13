const pool = require('../config/db');
const { calculateDistance } = require('../utils/geo');

const Incident = {
  /**
   * Crear nuevo incidente
   */
  create: async (data) => {
    const {
      userId,
      typeId,
      title,
      description,
      latitude,
      longitude,
      priority = 'medium',
      photoFilename = null,
    } = data;

    // Validar que lat y lng sean números en rangos válidos
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      throw new Error('Latitud y longitud deben ser números válidos');
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      throw new Error('Coordenadas fuera de rango: lat [-90, 90], lng [-180, 180]');
    }

    const query = `
      INSERT INTO incidents (user_id, type_id, title, description, latitude, longitude, priority, photo_filename)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING 
        id, user_id, type_id, title, description, latitude, longitude,
        status, priority, photo_filename, assigned_agent_id, created_at, updated_at;
    `;

    const result = await pool.query(query, [
      userId,
      typeId,
      title,
      description || null,
      lat,
      lng,
      priority,
      photoFilename,
    ]);

    return result.rows[0];
  },

  /**
   * Obtener incidente por ID (con datos del usuario y tipo)
   */
  findById: async (id) => {
    const query = `
      SELECT 
        i.id, i.user_id, i.type_id, i.title, i.description,
        i.latitude, i.longitude, i.status, i.priority, i.photo_filename,
        i.assigned_agent_id, i.solved_by_id, i.resolution_notes, i.resolved_at,
        i.reviewed_by, i.created_at, i.updated_at,
        u.email as reporter_email, u.full_name as reporter_name,
        t.name as incident_type_name, t.category as incident_category, t.weight,
        a.email as assigned_agent_email, a.full_name as assigned_agent_name,
        s.email as solved_by_email, s.full_name as solved_by_name
      FROM incidents i
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN incident_types t ON i.type_id = t.id
      LEFT JOIN users a ON i.assigned_agent_id = a.id
      LEFT JOIN users s ON i.solved_by_id = s.id
      WHERE i.id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Listar incidentes con filtros opcionales
   */
  findAll: async (filters = {}) => {
    const { status, priority, typeId, userId, assignedAgentId, limit = 50, offset = 0 } = filters;

    let query = `
      SELECT 
        i.id, i.user_id, i.type_id, i.title, i.description,
        i.latitude, i.longitude, i.status, i.priority, i.photo_filename,
        i.assigned_agent_id, i.resolved_at,
        i.created_at, i.updated_at,
        u.email as reporter_email, u.full_name as reporter_name,
        t.name as incident_type_name,
        a.email as assigned_agent_email, a.full_name as assigned_agent_name
      FROM incidents i
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN incident_types t ON i.type_id = t.id
      LEFT JOIN users a ON i.assigned_agent_id = a.id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 1;

    if (status) {
      query += ` AND i.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (priority) {
      query += ` AND i.priority = $${paramCount}`;
      params.push(priority);
      paramCount++;
    }

    if (typeId) {
      query += ` AND i.type_id = $${paramCount}`;
      params.push(typeId);
      paramCount++;
    }

    if (userId) {
      query += ` AND i.user_id = $${paramCount}`;
      params.push(userId);
      paramCount++;
    }

    if (assignedAgentId) {
      query += ` AND i.assigned_agent_id = $${paramCount}`;
      params.push(assignedAgentId);
      paramCount++;
    }

    query += ` ORDER BY i.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1};`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    return result.rows;
  },

  /**
   * Buscar incidentes por radio (sin PostGIS)
   * Usa la fórmula Haversine en JavaScript
   */
  findByRadius: async (centerLat, centerLng, radiusMeters, filters = {}) => {
    // Obtener todos los incidentes (filtrados)
    const allIncidents = await Incident.findAll({
      ...filters,
      limit: 1000, // Traer bastantes para filtrar por distancia
    });

    // Filtrar por distancia usando fórmula Haversine
    const nearby = allIncidents
      .map((incident) => ({
        ...incident,
        distance_m: calculateDistance(
          centerLat,
          centerLng,
          incident.latitude,
          incident.longitude
        ),
      }))
      .filter((incident) => incident.distance_m <= radiusMeters)
      .sort((a, b) => a.distance_m - b.distance_m);

    return nearby;
  },

  /**
   * Actualizar incidente
   */
  update: async (id, updates) => {
    const { 
      status, 
      priority, 
      assignedAgentId, 
      solvedById, 
      resolutionNotes,
      reviewedBy, 
      description 
    } = updates;

    const query = `
      UPDATE incidents
      SET 
        status = COALESCE($1, status),
        priority = COALESCE($2, priority),
        assigned_agent_id = COALESCE($3, assigned_agent_id),
        solved_by_id = COALESCE($4, solved_by_id),
        resolution_notes = COALESCE($5, resolution_notes),
        reviewed_by = COALESCE($6, reviewed_by),
        description = COALESCE($7, description),
        resolved_at = CASE 
          WHEN $8 = 'resolved' AND status != 'resolved' THEN NOW()
          ELSE resolved_at
        END
      WHERE id = $9
      RETURNING 
        id, user_id, type_id, title, description, latitude, longitude,
        status, priority, photo_filename, assigned_agent_id, solved_by_id,
        resolution_notes, resolved_at, reviewed_by,
        created_at, updated_at;
    `;

    const result = await pool.query(query, [
      status || null,
      priority || null,
      assignedAgentId || null,
      solvedById || null,
      resolutionNotes || null,
      reviewedBy || null,
      description || null,
      status || null,
      id,
    ]);

    return result.rows[0] || null;
  },

  /**
   * Cambiar estado de incidente
   */
  updateStatus: async (id, status, reviewedById = null) => {
    const query = `
      UPDATE incidents
      SET 
        status = $1,
        reviewed_by = COALESCE($2, reviewed_by)
      WHERE id = $3
      RETURNING 
        id, status, reviewed_by, updated_at;
    `;

    const result = await pool.query(query, [status, reviewedById, id]);
    return result.rows[0] || null;
  },

  /**
   * Asignar incidente a un agente
   */
  assignToAgent: async (incidentId, agentId) => {
    const query = `
      UPDATE incidents
      SET assigned_agent_id = $1
      WHERE id = $2
      RETURNING id, assigned_agent_id, updated_at;
    `;

    const result = await pool.query(query, [agentId, incidentId]);
    return result.rows[0] || null;
  },

  /**
   * Marcar incidente como resuelto
   */
  resolve: async (incidentId, solvedById, resolutionNotes = null) => {
    const query = `
      UPDATE incidents
      SET 
        status = 'resolved',
        solved_by_id = $1,
        resolution_notes = COALESCE($2, resolution_notes),
        resolved_at = NOW()
      WHERE id = $3
      RETURNING 
        id, status, solved_by_id, resolution_notes, resolved_at, updated_at;
    `;

    const result = await pool.query(query, [solvedById, resolutionNotes, incidentId]);
    return result.rows[0] || null;
  },

  /**
   * Eliminar incidente
   */
  delete: async (id) => {
    const query = `DELETE FROM incidents WHERE id = $1 RETURNING id;`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Obtener estadísticas por tipo
   */
  getStatsByType: async () => {
    const query = `
      SELECT 
        t.id, t.name, t.category, t.weight,
        COUNT(i.id) as total_count,
        SUM(CASE WHEN i.status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN i.status = 'reviewed' THEN 1 ELSE 0 END) as reviewed,
        SUM(CASE WHEN i.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN i.status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        AVG(EXTRACT(EPOCH FROM (i.resolved_at - i.created_at))/3600)::INT as avg_resolution_hours
      FROM incident_types t
      LEFT JOIN incidents i ON t.id = i.type_id
      GROUP BY t.id, t.name, t.category, t.weight
      ORDER BY total_count DESC;
    `;

    const result = await pool.query(query);
    return result.rows;
  },

  /**
   * Obtener zonas de calor (áreas con muchos incidentes)
   */
  getHotZones: async (limit = 10) => {
    const query = `
      SELECT 
        ROUND(latitude::numeric, 2) as lat_zone,
        ROUND(longitude::numeric, 2) as lng_zone,
        COUNT(*) as incident_count,
        SUM(CASE WHEN t.weight IS NOT NULL THEN t.weight ELSE 1 END) as heat_score
      FROM incidents i
      LEFT JOIN incident_types t ON i.type_id = t.id
      WHERE i.status != 'resolved'
      GROUP BY lat_zone, lng_zone
      ORDER BY heat_score DESC
      LIMIT $1;
    `;

    const result = await pool.query(query, [limit]);
    return result.rows;
  },
};

module.exports = Incident;
