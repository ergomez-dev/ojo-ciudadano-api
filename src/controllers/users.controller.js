const User = require('../models/User');

const usersController = {
  // POST /api/users - Crear usuario
  createUser: async (req, res) => {
    try {
      const { email, fullName, role = 'citizen' } = req.body;

      if (!email || !fullName) {
        return res.status(400).json({
          status: 'error',
          message: 'Faltan campos requeridos: email, fullName',
        });
      }

      const validRoles = ['citizen', 'agent', 'admin'];
      if (role && !validRoles.includes(role)) {
        return res.status(400).json({
          status: 'error',
          message: `Role inválido. Valores permitidos: ${validRoles.join(', ')}`,
        });
      }

      // Verificar que el email no exista
      const existing = await User.findByEmail(email);
      if (existing) {
        return res.status(409).json({
          status: 'error',
          message: 'El email ya está registrado',
        });
      }

      const user = await User.create(email, fullName, role);

      res.status(201).json({
        status: 'success',
        message: 'Usuario creado correctamente',
        data: user,
      });
    } catch (error) {
      console.error('Error en createUser:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al crear usuario',
        error: error.message,
      });
    }
  },

  // GET /api/users/:id - Obtener usuario por ID
  getUserById: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'Usuario no encontrado',
        });
      }

      res.json({
        status: 'success',
        data: user,
      });
    } catch (error) {
      console.error('Error en getUserById:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener usuario',
        error: error.message,
      });
    }
  },

  // GET /api/users - Listar usuarios
  getUsers: async (req, res) => {
    try {
      const { role } = req.query;

      const users = await User.findAll(role);

      res.json({
        status: 'success',
        data: users,
        count: users.length,
      });
    } catch (error) {
      console.error('Error en getUsers:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener usuarios',
        error: error.message,
      });
    }
  },

  // PUT /api/users/:id - Actualizar usuario
  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      const { email, fullName, role } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      // Verificar que el usuario existe
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'Usuario no encontrado',
        });
      }

      // Si se cambia el email, verificar que no exista otro con ese email
      if (email && email !== user.email) {
        const existing = await User.findByEmail(email);
        if (existing) {
          return res.status(409).json({
            status: 'error',
            message: 'El email ya está registrado',
          });
        }
      }

      const validRoles = ['citizen', 'agent', 'admin'];
      if (role && !validRoles.includes(role)) {
        return res.status(400).json({
          status: 'error',
          message: `Role inválido. Valores permitidos: ${validRoles.join(', ')}`,
        });
      }

      const updated = await User.update(id, { email, fullName, role });

      res.json({
        status: 'success',
        message: 'Usuario actualizado',
        data: updated,
      });
    } catch (error) {
      console.error('Error en updateUser:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al actualizar usuario',
        error: error.message,
      });
    }
  },

  // DELETE /api/users/:id - Eliminar usuario
  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          status: 'error',
          message: 'ID inválido',
        });
      }

      const result = await User.delete(id);

      if (!result) {
        return res.status(404).json({
          status: 'error',
          message: 'Usuario no encontrado',
        });
      }

      res.json({
        status: 'success',
        message: 'Usuario eliminado correctamente',
        data: { id: result.id },
      });
    } catch (error) {
      console.error('Error en deleteUser:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error al eliminar usuario',
        error: error.message,
      });
    }
  },
};

module.exports = usersController;
