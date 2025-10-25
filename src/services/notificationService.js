const Notification = require('../models/Notification');

class NotificationService {
  static async getAllNotifications(filters = {}) {
    return await Notification.findAll(filters);
  }

  static async getNotificationById(id) {
    const notification = await Notification.findById(id);
    if (!notification) {
      throw new Error('Notification not found');
    }

    return notification;
  }

  static async createNotification(notificationData) {
    const { title, description, userId, targetUrl } = notificationData;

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
    // Check if notification exists
    await NotificationService.getNotificationById(id);

    const { title, description, status } = updateData;

    const updatedNotification = await Notification.update(id, {
      title: title ? title.trim() : undefined,
      description: description ? description.trim() : undefined,
      status: status
    });

    return updatedNotification;
  }

  static async deleteNotification(id) {
    // Check if notification exists
    await NotificationService.getNotificationById(id);
    return await Notification.delete(id);
  }

  static async markAsRead(id) {
    // Check if notification exists
    await NotificationService.getNotificationById(id);
    return await Notification.markAsRead(id);
  }

  static async createTaskNotification(taskData, createdByUser) {
    return await Notification.createTaskNotification(taskData, createdByUser);
  }

  static async getNotificationsByUserId(userId) {
    return await Notification.findAll({ userId: parseInt(userId) });
  }
}

module.exports = NotificationService;
