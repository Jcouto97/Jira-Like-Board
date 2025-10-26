const Notification = require('../models/Notification');
const { query } = require('../../config/database');
const { validateAndFilterUpdateFields } = require('../middleware/notificationValidation');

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

    // Validate and filter allowed fields using validation middleware
    const filteredData = validateAndFilterUpdateFields(updateData);

    const updatedNotification = await Notification.update(id, filteredData);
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
    // Business logic for creating task notifications
    const title = `New task created: ${taskData.title}`;
    const description = `A new task "${taskData.title}" has been created by ${createdByUser.name}`;
    const targetUrl = `www.shchallenge.com/tasks/${taskData.id}`;

    // Get all managers to notify
    const managersResult = await query('SELECT id FROM users WHERE role = ?', ['manager']);
    const managers = managersResult.rows; // MySQL returns { rows: [] } format

    if (!managers || managers.length === 0) {
      console.log('No managers found to notify');
      return [];
    }

    const notifications = [];
    for (const manager of managers) {
      try {
        const notification = await Notification.create({
          title,
          description,
          userId: manager.id,
          targetUrl
        });
        notifications.push(notification);
      } catch (error) {
        console.error(`Failed to create notification for manager ${manager.id}:`, error.message);
      }
    }

    return notifications;
  }

  static async getNotificationsByUserId(userId) {
    return await Notification.findAll({ userId: parseInt(userId) });
  }
}

module.exports = NotificationService;
