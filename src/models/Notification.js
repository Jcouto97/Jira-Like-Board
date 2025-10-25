const { query } = require('../../config/database');

class Notification {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.status = data.status;
    this.userId = data.user_id;
    this.targetUrl = data.target_url;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  static async create(notificationData) {
    const { title, description, userId, targetUrl } = notificationData;
    
    const result = await query(
      `INSERT INTO notifications (title, description, user_id, target_url) 
       VALUES (?, ?, ?, ?)`,
      [title, description || null, userId, targetUrl || null]
    );

    const newNotification = await Notification.findById(result.rows.insertId);
    return newNotification;
  }

  static async findById(id) {
    const result = await query('SELECT * FROM notifications WHERE id = ?', [id]);
    
    if (result.rows.length === 0) {
      return null;
    }

    return new Notification(result.rows[0]);
  }

  static async findAll(filters = {}) {
    let sql = 'SELECT * FROM notifications WHERE 1=1';
    const params = [];

    // Add userId filter
    if (filters.userId) {
      sql += ' AND user_id = ?';
      params.push(parseInt(filters.userId));
    }

    // Add status filter
    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    sql += ' ORDER BY created_at DESC';

    const result = await query(sql, params);
    return result.rows.map(row => new Notification(row));
  }

  static async update(id, updateData) {
    const allowedFields = ['title', 'description', 'status'];
    const fields = [];
    const values = [];

    // Build dynamic update query
    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key) && updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id);
    const sql = `UPDATE notifications SET ${fields.join(', ')} WHERE id = ?`;

    const result = await query(sql, values);
    
    if (result.rows.affectedRows === 0) {
      return null;
    }

    return await Notification.findById(id);
  }

  static async delete(id) {
    const notification = await Notification.findById(id);
    if (!notification) {
      return null;
    }

    await query('DELETE FROM notifications WHERE id = ?', [id]);
    return notification;
  }

  static async markAsRead(id) {
    return await Notification.update(id, { status: 'read' });
  }

  static async createTaskNotification(taskData, createdByUser) {
    const title = `New task created: ${taskData.title}`;
    const description = `A new task "${taskData.title}" has been created by ${createdByUser.name}`;
    const targetUrl = `www.shchallenge.com/tasks/${taskData.id}`;

    // Get all managers to notify
    const managersResult = await query('SELECT id FROM users WHERE role = ?', ['manager']);
    const managers = managersResult.rows; // MySQL returns { rows: [] } format

    const notifications = [];
    for (const manager of managers) {
      const notification = await Notification.create({
        title,
        description,
        userId: manager.id,
        targetUrl
      });
      notifications.push(notification);
    }

    return notifications;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      status: this.status,
      userId: this.userId,
      targetUrl: this.targetUrl,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Notification;
