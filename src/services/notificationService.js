const Notification = require('../models/Notification');

class NotificationService {
  static async getAllNotifications(filters = {}) {
    return await Notification.findAll(filters);
  }

  static async getNotificationById(id) {
    if (!id || isNaN(id)) {
      throw new Error('Valid notification ID is required');
    }

    const notification = await Notification.findById(id);
    if (!notification) {
      throw new Error('Notification not found');
    }

    return notification;
  }

  static async createNotification(notificationData) {
    const { title, description, userId, targetUrl } = notificationData;

    // Validate required fields
    if (!title || !title.trim()) {
      throw new Error('Title is required');
    }

    if (!userId || isNaN(userId)) {
      throw new Error('Valid user ID is required');
    }

    // Create the notification
    const newNotification = await Notification.create({
      title: title.trim(),
      description: description ? description.trim() : null,
      userId: parseInt(userId),
      targetUrl: targetUrl ? targetUrl.trim() : null
    });

    return newNotification;
  }

  static async updateNotification(id, updateData) {
    const notification = await NotificationService.getNotificationById(id);
    
    const { title, description, status } = updateData;

    // Validate status if provided
    if (status && !['new', 'read'].includes(status)) {
      throw new Error('Invalid status. Must be either new or read');
    }

    const updatedNotification = await Notification.update(id, {
      title: title ? title.trim() : undefined,
      description: description ? description.trim() : undefined,
      status: status
    });

    return updatedNotification;
  }

  static async deleteNotification(id) {
    const notification = await NotificationService.getNotificationById(id);
    return await Notification.delete(id);
  }

  static async markAsRead(id) {
    const notification = await NotificationService.getNotificationById(id);
    return await Notification.markAsRead(id);
  }

  static async createTaskNotification(taskData, createdByUser) {
    return await Notification.createTaskNotification(taskData, createdByUser);
  }

  static async getNotificationsByUserId(userId) {
    if (!userId || isNaN(userId)) {
      throw new Error('Valid user ID is required');
    }

    return await Notification.findAll({ userId: parseInt(userId) });
  }
}

module.exports = NotificationService;
