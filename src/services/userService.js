const User = require('../models/User');
const { validateAndFilterUpdateFields, validateAndFilterCreateFields } = require('../middleware/userValidation');
const { query } = require('../../config/database');

class UserService {
  static async createUser(userData) {
    const { name, email, password, role } = userData;

    // Check if email already exists
    const emailExists = await User.emailExists(email);
    if (emailExists) {
      throw new Error('Email already exists');
    }

    // Validate and filter create fields using validation middleware
    const filteredData = validateAndFilterCreateFields({ name, email, password, role });

    // Create the user
    const newUser = await User.create(filteredData);

    return newUser;
  }

  static async getAllUsers(filters = {}) {
    return await User.findAll(filters);
  }

  static async getUserById(id) {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  static async updateUser(id, updateData, requestingUserId = null) {
    // Get current user
    const currentUser = await User.findById(id);
    if (!currentUser) {
      throw new Error('User not found');
    }

    // Check permissions if requesting user ID is provided
    if (requestingUserId) {
      const requestingUser = await User.findById(requestingUserId);
      if (!requestingUser) {
        throw new Error('Requesting user not found');
      }

      // technician Can only update their own profile
      if (requestingUser.role === 'technician' && parseInt(requestingUserId) !== parseInt(id)) {
        throw new Error('Access denied. Technicians can only update their own profile.');
      }
    }

    // Validate and filter allowed fields using validation middleware
    const filteredData = validateAndFilterUpdateFields(updateData);

    // Check if email already exists (excluding current user)
    if (filteredData.email) {
      const emailExists = await User.emailExists(filteredData.email, id);
      if (emailExists) {
        throw new Error('Email already exists');
      }
    }

    // Update the user
    const updatedUser = await User.update(id, filteredData);
    return updatedUser;
  }

  static async deleteUser(id, requestingUserId = null) {
    const user = await User.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    // Check permissions if requesting user ID is provided
    if (requestingUserId) {
      const requestingUser = await User.findById(requestingUserId);
      if (!requestingUser) {
        throw new Error('Requesting user not found');
      }

      // Only managers can delete users
      if (requestingUser.role !== 'manager') {
        throw new Error('Access denied. Only managers can delete users.');
      }
    }

    return await User.delete(id);
  }

  static async authenticateUser(email, password) {
    // Find user by email (normalize email)
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findByEmail(normalizedEmail);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Validate password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    return user;
  }

  // Helper function to add task to user's JSON array
  static async addTaskToUser(userId, taskId) {
    await query(`
      UPDATE users
      SET tasks = JSON_ARRAY_APPEND(tasks, '$', ?)
      WHERE id = ?
    `, [taskId, userId]);
  }

  // Helper function to remove task from user's JSON array
  static async removeTaskFromUser(userId, taskId) {
    // Get current tasks
    const { rows } = await query('SELECT tasks FROM users WHERE id = ?', [userId]);

    if (rows.length > 0) {
      let currentTasks = [];
      try {
        if (rows[0].tasks) {
          currentTasks = typeof rows[0].tasks === 'string'
            ? JSON.parse(rows[0].tasks)
            : rows[0].tasks;
        }
      } catch (error) {
        currentTasks = [];
      }

      // Filter out the task (convert taskId to number for comparison)
      const taskIdNum = parseInt(taskId);
      const updatedTasks = currentTasks.filter(id => parseInt(id) !== taskIdNum);

      // Only update if the array actually changed
      if (updatedTasks.length !== currentTasks.length) {
        await query(
          'UPDATE users SET tasks = ? WHERE id = ?',
          [JSON.stringify(updatedTasks), userId]
        );
      }
    }
  }
}

module.exports = UserService;
