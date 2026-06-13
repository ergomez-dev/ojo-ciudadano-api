const pool = require('../config/db');

const AgentSpecialization = {
  /**
   * Asignar especialización a un agente
   */
  assign: async (userId, typeId) => {
    const query = `
      INSERT INTO agent_specializations (user_id, type_id, activo)
      VALUES ($1, $2, TRUE)
      ON CONFLICT (user_id, type_id) 
      DO UPDATE SET activo = TRUE, fecha_asignacion = NOW()
      RETURNING id, user_id, type_id, activo, fecha_asignacion;
    `;
    const result = await pool.query(query, [userId, typeId]);
    return result.rows[0];
  },

  /**
   * Obtener especialización por ID
   */
  findById: async (id) => {
    const query = `
      SELECT id, user_id, type_id, activo, fecha_asignacion
      FROM agent_specializations
      WHERE id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Listar especialidades de un agente
   */
  findByAgentId: async (userId) => {
    const query = `
      SELECT 
        s.id, s.user_id, s.type_id, s.activo, s.fecha_asignacion,
        t.name as type_name, t.category, t.weight
      FROM agent_specializations s
      LEFT JOIN incident_types t ON s.type_id = t.id
      WHERE s.user_id = $1
      ORDER BY s.activo DESC, t.weight DESC;
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  },

  /**
   * Listar agentes que pueden resolver un tipo específico
   */
  findByTypeId: async (typeId) => {
    const query = `
      SELECT 
        s.id, s.user_id, s.type_id, s.activo, s.fecha_asignacion,
        u.email, u.full_name, u.role
      FROM agent_specializations s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.type_id = $1 AND s.activo = TRUE
      ORDER BY u.full_name;
    `;
    const result = await pool.query(query, [typeId]);
    return result.rows;
  },

  /**
   * Listar todas las especialidades
   */
  findAll: async (onlyActive = true) => {
    let query = `
      SELECT 
        s.id, s.user_id, s.type_id, s.activo, s.fecha_asignacion,
        u.email, u.full_name, u.role,
        t.name as type_name, t.category, t.weight
      FROM agent_specializations s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN incident_types t ON s.type_id = t.id
    `;

    if (onlyActive) {
      query += ` WHERE s.activo = TRUE`;
    }

    query += ` ORDER BY u.full_name, t.weight DESC;`;

    const result = await pool.query(query);
    return result.rows;
  },

  /**
   * Revocar especialización (desactivar)
   */
  revoke: async (id) => {
    const query = `
      UPDATE agent_specializations
      SET activo = FALSE
      WHERE id = $1
      RETURNING id, user_id, type_id, activo;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Activar especialización
   */
  activate: async (id) => {
    const query = `
      UPDATE agent_specializations
      SET activo = TRUE
      WHERE id = $1
      RETURNING id, user_id, type_id, activo;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Eliminar especialización
   */
  delete: async (id) => {
    const query = `DELETE FROM agent_specializations WHERE id = $1 RETURNING id;`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Verificar si un agente tiene especialidad en un tipo
   */
  hasSpecialization: async (userId, typeId) => {
    const query = `
      SELECT id FROM agent_specializations
      WHERE user_id = $1 AND type_id = $2 AND activo = TRUE;
    `;
    const result = await pool.query(query, [userId, typeId]);
    return result.rows.length > 0;
  },

  /**
   * Obtener incidentes que puede resolver un agente
   */
  getAssignableIncidents: async (agentId) => {
    const query = `
      SELECT DISTINCT 
        i.id, i.title, i.type_id, i.latitude, i.longitude,
        i.status, i.priority, i.created_at,
        t.name as type_name, t.weight
      FROM incidents i
      LEFT JOIN incident_types t ON i.type_id = t.id
      INNER JOIN agent_specializations s ON t.id = s.type_id
      WHERE s.user_id = $1 
        AND s.activo = TRUE
        AND i.status IN ('pending', 'reviewed')
      ORDER BY t.weight DESC, i.priority DESC, i.created_at ASC;
    `;
    const result = await pool.query(query, [agentId]);
    return result.rows;
  },
};

module.exports = AgentSpecialization;
