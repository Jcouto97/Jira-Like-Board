const User = require('../models/User');
const { query } = require('../../config/database');

class UserService {
  static async createUser(userData) {
    const { name, email, password, role } = userData;

    // Check if email already exists
    const emailExists = await User.emailExists(email);
    if (emailExists) {
      throw new Error('Email already exists');
    }

    // Create the user
    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: password,
      role: role || 'technician'
    });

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

  static async updateUser(id, updateData) {
    // Get current user
    const currentUser = await User.findById(id);
    if (!currentUser) {
      throw new Error('User not found');
    }

    // Check if email already exists (excluding current user)
    if (updateData.email) {
      const emailExists = await User.emailExists(updateData.email, id);
      if (emailExists) {
        throw new Error('Email already exists');
      }
      updateData.email = updateData.email.toLowerCase().trim();
    }

    // Trim name if provided
    if (updateData.name) {
      updateData.name = updateData.name.trim();
    }

    // Update the user
    const updatedUser = await User.update(id, updateData);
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
    // Find user by email
    const user = await User.findByEmail(email.toLowerCase().trim());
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
