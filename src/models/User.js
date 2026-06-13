const pool = require('../config/db');

const User = {
  /**
   * Crear nuevo usuario
   */
  create: async (email, fullName, role = 'citizen') => {
    const query = `
      INSERT INTO users (email, full_name, role)
      VALUES ($1, $2, $3)
      RETURNING id, email, full_name, role, created_at;
    `;
    const result = await pool.query(query, [email, fullName, role]);
    return result.rows[0];
  },

  /**
   * Obtener usuario por ID
   */
  findById: async (id) => {
    const query = `
      SELECT id, email, full_name, role, created_at, updated_at
      FROM users
      WHERE id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  /**
   * Obtener usuario por email
   */
  findByEmail: async (email) => {
    const query = `
      SELECT id, email, full_name, role, created_at, updated_at
      FROM users
      WHERE email = $1;
    `;
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  },

  /**
   * Listar todos los usuarios
   */
  findAll: async (role = null) => {
    let query = `
      SELECT id, email, full_name, role, created_at, updated_at
      FROM users
    `;
    const params = [];

    if (role) {
      query += ` WHERE role = $1`;
      params.push(role);
    }

    query += ` ORDER BY created_at DESC;`;
    const result = await pool.query(query, params);
    return result.rows;
  },

  /**
   * Actualizar usuario
   */
  update: async (id, updates) => {
    const { email, fullName, role } = updates;
    const query = `
      UPDATE users
      SET 
        email = COALESCE($1, email),
        full_name = COALESCE($2, full_name),
        role = COALESCE($3, role)
      WHERE id = $4
      RETURNING id, email, full_name, role, updated_at;
    `;
    const result = await pool.query(query, [email, fullName, role, id]);
    return result.rows[0] || null;
  },

  /**
   * Eliminar usuario
   */
  delete: async (id) => {
    const query = `DELETE FROM users WHERE id = $1 RETURNING id;`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },
};

module.exports = User;
