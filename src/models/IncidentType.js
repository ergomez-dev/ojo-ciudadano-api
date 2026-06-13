const pool = require('../config/db');

const IncidentType = {
  /**
   * Crear nuevo tipo de incidente
   */
  create: async (name, category, weight = 1, description = null) => {
    const query = `
      INSERT INTO incident_types (name, category, weight, description)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, category, weight, description, created_at;
    `;
    const result = await pool.query(query, [name, category, weight, description]);
    return result.rows[0];
  },

  /**
   * Obtener tipo por ID
   */
  findById: async (id) => {
    const query = `
      SELECT id, name, category, weight, description, created_at
      FROM incident_types
      WHERE id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Obtener tipo por nombre
   */
  findByName: async (name) => {
    const query = `
      SELECT id, name, category, weight, description, created_at
      FROM incident_types
      WHERE name = $1;
    `;
    const result = await pool.query(query, [name]);
    return result.rows[0] || null;
  },

  /**
   * Listar todos los tipos
   */
  findAll: async () => {
    const query = `
      SELECT id, name, category, weight, description, created_at
      FROM incident_types
      ORDER BY weight DESC, name ASC;
    `;
    const result = await pool.query(query);
    return result.rows;
  },

  /**
   * Listar tipos por categoría
   */
  findByCategory: async (category) => {
    const query = `
      SELECT id, name, category, weight, description, created_at
      FROM incident_types
      WHERE category = $1
      ORDER BY weight DESC, name ASC;
    `;
    const result = await pool.query(query, [category]);
    return result.rows;
  },

  /**
   * Actualizar tipo
   */
  update: async (id, updates) => {
    const { name, category, weight, description } = updates;
    const query = `
      UPDATE incident_types
      SET 
        name = COALESCE($1, name),
        category = COALESCE($2, category),
        weight = COALESCE($3, weight),
        description = COALESCE($4, description)
      WHERE id = $5
      RETURNING id, name, category, weight, description, created_at;
    `;
    const result = await pool.query(query, [name, category, weight, description, id]);
    return result.rows[0] || null;
  },

  /**
   * Eliminar tipo
   */
  delete: async (id) => {
    const query = `DELETE FROM incident_types WHERE id = $1 RETURNING id;`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },
};

module.exports = IncidentType;
