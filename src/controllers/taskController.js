const TaskService = require('../services/taskService');

class TaskController {
  static async getAllTasks(req, res) {
    try {
      const filters = req.query || {};
      const userId = req.headers['x-user-id']; // Simple header-based user identification
      const tasks = await TaskService.getAllTasks(filters, userId);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: tasks.map(task => task.toJSON()),
        count: tasks.length
      }, null, 2));
    } catch (error) {
      const statusCode = error.message.includes('Access denied') ? 403 : 500;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }

  static async getTaskById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.headers['x-user-id'];
      const task = await TaskService.getTaskById(id, userId);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: task.toJSON()
      }, null, 2));
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 :
                        error.message.includes('Access denied') ? 403 : 400;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }

  static async createTask(req, res) {
    try {
      const { title, description, priority, status, assignedTo } = req.body;
      const createdBy = req.headers['x-user-id'] || req.body.createdBy;

      if (!createdBy) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'User ID is required (provide x-user-id header or createdBy in body)'
        }, null, 2));
        return;
      }

      // Convert string IDs to integers
      const createdByInt = parseInt(createdBy);
      const assignedToInt = assignedTo ? parseInt(assignedTo) : createdByInt;

      const task = await TaskService.createTask({
        title,
        description,
        priority,
        status,
        assignedTo: assignedToInt
      }, createdByInt);

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: task.toJSON(),
        message: 'Task created successfully'
      }, null, 2));
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 :
                        error.message.includes('Only technicians can create tasks') ? 403 : 400;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }

  static async updateTask(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const userId = req.headers['x-user-id'];

      const task = await TaskService.updateTask(id, updateData, userId);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: task.toJSON(),
        message: 'Task updated successfully'
      }, null, 2));
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 :
                        error.message.includes('Access denied') ? 403 :
                        error.message.includes('Only technicians') ? 401 : 400;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }

  static async deleteTask(req, res) {
    try {
      const { id } = req.params;
      const userId = req.headers['x-user-id'];
      const deletedTask = await TaskService.deleteTask(id, userId);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: deletedTask.toJSON(),
        message: 'Task deleted successfully'
      }, null, 2));
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 :
                        error.message.includes('Access denied') ? 403 :
                        error.message.includes('Only managers') ? 403 : 400;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }
}

module.exports = TaskController;
