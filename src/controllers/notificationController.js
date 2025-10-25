const NotificationService = require('../services/notificationService');

class NotificationController {
  static async getAllNotifications(req, res) {
    try {
      const filters = {};
      if (req.query.userId) {
        filters.userId = req.query.userId;
      }
      if (req.query.status) {
        filters.status = req.query.status;
      }

      const notifications = await NotificationService.getAllNotifications(filters);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: notifications.map(notification => notification.toJSON()),
        count: notifications.length
      }, null, 2));

    } catch (error) {
      console.error('Error in getAllNotifications:', error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: 'Internal server error'
      }, null, 2));
    }
  }

  static async getNotificationById(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Valid notification ID is required'
        }, null, 2));
        return;
      }

      const notification = await NotificationService.getNotificationById(parseInt(id));

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: notification.toJSON()
      }, null, 2));

    } catch (error) {
      if (error.message === 'Notification not found') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Notification not found'
        }, null, 2));
      } else {
        console.error('Error in getNotificationById:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error'
        }, null, 2));
      }
    }
  }

  static async createNotification(req, res) {
    try {
      const { title, description, userId, targetUrl } = req.body;

      const notification = await NotificationService.createNotification({
        title,
        description,
        userId,
        targetUrl
      });

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: notification.toJSON(),
        message: 'Notification created successfully'
      }, null, 2));

    } catch (error) {
      console.error('Error in createNotification:', error);
      
      if (error.message.includes('required') || error.message.includes('Invalid')) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: error.message
        }, null, 2));
      } else {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error'
        }, null, 2));
      }
    }
  }

  static async updateNotification(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Valid notification ID is required'
        }, null, 2));
        return;
      }

      const notification = await NotificationService.updateNotification(parseInt(id), req.body);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: notification.toJSON(),
        message: 'Notification updated successfully'
      }, null, 2));

    } catch (error) {
      if (error.message === 'Notification not found') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Notification not found'
        }, null, 2));
      } else if (error.message.includes('Invalid')) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: error.message
        }, null, 2));
      } else {
        console.error('Error in updateNotification:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error'
        }, null, 2));
      }
    }
  }

  static async deleteNotification(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Valid notification ID is required'
        }, null, 2));
        return;
      }

      await NotificationService.deleteNotification(parseInt(id));

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        message: 'Notification deleted successfully'
      }, null, 2));

    } catch (error) {
      if (error.message === 'Notification not found') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Notification not found'
        }, null, 2));
      } else {
        console.error('Error in deleteNotification:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error'
        }, null, 2));
      }
    }
  }

  static async markAsRead(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Valid notification ID is required'
        }, null, 2));
        return;
      }

      const notification = await NotificationService.markAsRead(parseInt(id));

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: notification.toJSON(),
        message: 'Notification marked as read'
      }, null, 2));

    } catch (error) {
      if (error.message === 'Notification not found') {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Notification not found'
        }, null, 2));
      } else {
        console.error('Error in markAsRead:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Internal server error'
        }, null, 2));
      }
    }
  }
}

module.exports = NotificationController;
