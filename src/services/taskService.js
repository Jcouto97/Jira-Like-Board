const Task = require('../models/Task');
const User = require('../models/User');
const UserService = require('./userService');
const Notification = require('../models/Notification');


class TaskService {
  // Helper method to check if user can access a task
  static async checkTaskAccess(taskId, userId, action = 'view') {
    const user = await UserService.getUserById(userId);
    const task = await Task.findById(taskId);

    if (!task) {
      throw new Error('Task not found');
    }

    // Managers can view all tasks, update any task, and delete any task
    if (user.role === 'manager') {
      return { user, task, hasAccess: true };
    }

    // Technicians can only access their own tasks (created by them or assigned to them)
    if (user.role === 'technician') {
      // Convert userId to integer for comparison
      const userIdInt = parseInt(userId);
      const isOwner = task.createdBy === userIdInt || task.assignedTo === userIdInt;

      if (action === 'delete') {
        // Only managers can delete tasks
        return { user, task, hasAccess: false };
      }

      // Technicians can view and update their own tasks
      return { user, task, hasAccess: isOwner };
    }

    return { user, task, hasAccess: false };
  }
  static async createTask(taskData, createdBy) {
    const { title, description, priority, status, assignedTo } = taskData;

    // Validate required fields
    if (!title || !createdBy) {
      throw new Error('Title and created by user ID are required');
    }

    // Validate priority
    const validPriorities = ['low', 'medium', 'high', 'critical'];
    if (priority && !validPriorities.includes(priority)) {
      throw new Error('Invalid priority. Must be one of: ' + validPriorities.join(', '));
    }

    // Validate status
    const validStatuses = ['backlog', 'todo', 'in_progress', 'review', 'done'];
    if (status && !validStatuses.includes(status)) {
      throw new Error('Invalid status. Must be one of: ' + validStatuses.join(', '));
    }

    // Verify creator exists and has permission to create tasks
    const creator = await UserService.getUserById(createdBy);

    // Only technicians can create tasks
    if (creator.role !== 'technician') {
      throw new Error('Only technicians can create tasks');
    }

    // Verify assigned user exists if provided
    if (assignedTo) {
      await UserService.getUserById(assignedTo);
    }

    // Create the task
    const newTask = await Task.create({
      title,
      description,
      priority: priority || 'medium',
      status: status || 'backlog',
      createdBy,
      assignedTo
    });

    // Add task to user arrays
    const userIds = [createdBy];
    if (assignedTo && assignedTo !== createdBy) {
      userIds.push(assignedTo);
    }
    await User.addTaskToUsers(userIds, newTask.id);

    // Create notifications for managers
    try {
      const createdByUser = await UserService.getUserById(createdBy);
      await Notification.createTaskNotification(newTask, createdByUser);
    } catch (notificationError) {
      console.error('Error creating task notification:', notificationError);
      // Don't fail task creation if notification fails
    }

    return newTask;
  }

  static async getAllTasks(filters = {}, userId = null) {
    const allTasks = await Task.findAll(filters);

    const user = await UserService.getUserById(userId);

    // Managers can view all tasks
    if (user.role === 'manager') {
      return allTasks;
    }

    // Technicians can only view their own tasks
    if (user.role === 'technician') {
      return allTasks.filter(task =>
        task.createdBy === userId || task.assignedTo === userId
      );
    }

    return [];
  }

  static async getTaskById(id, userId = null) {
    if (!id || isNaN(id)) {
      throw new Error('Valid task ID is required');
    }

    const task = await Task.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }

    // Check access permissions
    const { hasAccess } = await this.checkTaskAccess(id, userId, 'view');
    if (!hasAccess) {
      throw new Error('Access denied. You can only view your own tasks.');
    }

    return task;
  }

  static async updateTask(id, updateData, userId = null) {
    if (!id || isNaN(id)) {
      throw new Error('Valid task ID is required');
    }

    // Get current task
    const currentTask = await Task.findById(id);
    if (!currentTask) {
      throw new Error('Task not found');
    }

    // Check access permissions if userId provided
    if (userId) {
      const { hasAccess } = await this.checkTaskAccess(id, userId, 'update');
      if (!hasAccess) {
        throw new Error('Access denied. You can only update your own tasks.');
      }
    }

    // Validate priority if provided
    if (updateData.priority) {
      const validPriorities = ['low', 'medium', 'high', 'critical'];
      if (!validPriorities.includes(updateData.priority)) {
        throw new Error('Invalid priority. Must be one of: ' + validPriorities.join(', '));
      }
    }

    // Validate status if provided
    if (updateData.status) {
      const validStatuses = ['backlog', 'todo', 'in_progress', 'review', 'done'];
      if (!validStatuses.includes(updateData.status)) {
        throw new Error('Invalid status. Must be one of: ' + validStatuses.join(', '));
      }
    }

    // Handle assignee change
    if (updateData.assigned_to !== undefined) {
      const newAssigneeId = updateData.assigned_to;
      const oldAssigneeId = currentTask.assignedTo;

      // Verify new assignee exists if provided
      if (newAssigneeId) {
        await UserService.getUserById(newAssigneeId);
      }

      // Update user task arrays if assignee changed
      if (newAssigneeId !== oldAssigneeId) {
        // Remove task from old assignee (if exists and different from creator)
        if (oldAssigneeId && oldAssigneeId !== currentTask.createdBy) {
          await User.removeTaskFromUser(oldAssigneeId, id);
        }

        // Add task to new assignee (if exists and different from creator)
        if (newAssigneeId && newAssigneeId !== currentTask.createdBy) {
          await User.addTaskToUser(newAssigneeId, id);
        }
      }
    }

    // Update the task
    const updatedTask = await Task.update(id, updateData);
    if (!updatedTask) {
      throw new Error('Task not found');
    }

    return updatedTask;
  }

  static async deleteTask(id, userId = null) {
    if (!id || isNaN(id)) {
      throw new Error('Valid task ID is required');
    }

    const task = await Task.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }

    // Check access permissions if userId provided
    if (userId) {
      const { hasAccess } = await this.checkTaskAccess(id, userId, 'delete');
      if (!hasAccess) {
        throw new Error('Access denied. Only managers can delete tasks.');
      }
    }

    // Remove task from user arrays before deletion
    const userIds = [task.createdBy];
    if (task.assignedTo && task.assignedTo !== task.createdBy) {
      userIds.push(task.assignedTo);
    }
    await User.removeTaskFromUsers(userIds, id);

    return await Task.delete(id);
  }
}

module.exports = TaskService;
