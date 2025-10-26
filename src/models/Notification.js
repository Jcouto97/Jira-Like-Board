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
    const fields = [];
    const values = [];

    // Build dynamic update query
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      return null;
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
