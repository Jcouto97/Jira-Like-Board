const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'jira_board',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
};

const pool = mysql.createPool(dbConfig);

const query = async (text, params = []) => {
  const start = Date.now();
  const [rows] = await pool.execute(text, params);
  const duration = Date.now() - start;
  console.log(`Query executed in ${duration}ms: ${text.split('\n')[0].trim()}`);
  return { rows };
};

const testConnection = async () => {
  try {
    await pool.execute('SELECT 1');
    console.log('Database connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

const initializeDatabase = async () => {
  try {
    // Drop existing tables to clear all data
    console.log('Dropping existing tables...');
    await pool.execute('SET FOREIGN_KEY_CHECKS = 0');
    await pool.execute('DROP TABLE IF EXISTS notifications');
    await pool.execute('DROP TABLE IF EXISTS tasks');
    await pool.execute('DROP TABLE IF EXISTS users');
    await pool.execute('SET FOREIGN_KEY_CHECKS = 1');

    // Create users table
    await pool.execute(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('technician', 'manager') DEFAULT 'technician',
        tasks JSON DEFAULT (JSON_ARRAY()),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create tasks table
    await pool.execute(`
      CREATE TABLE tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
        status ENUM('backlog', 'todo', 'in_progress', 'review', 'done') DEFAULT 'backlog',
        created_by INT NOT NULL,
        assigned_to INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_status (status),
        INDEX idx_priority (priority),
        INDEX idx_created_by (created_by),
        INDEX idx_assigned_to (assigned_to)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create notifications table
    await pool.execute(`
      CREATE TABLE notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('new', 'read') DEFAULT 'new',
        user_id INT NOT NULL,
        target_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status (status),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('Database tables created successfully');

    // Create default users
    await createDefaultUsers();

    console.log('Database initialization completed successfully');
  } catch (error) {
    console.error('Database initialization failed:', error.message);
    throw error;
  }
};

const createDefaultUsers = async () => {
  try {
    console.log('Creating default users...');

    // Hash passwords
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create Manager user
    await pool.execute(`
      INSERT INTO users (name, email, password, role, tasks)
      VALUES (?, ?, ?, ?, ?)
    `, ['manager', 'manager@company.com', hashedPassword, 'manager', JSON.stringify([])]);

    // Create Technician user
    await pool.execute(`
      INSERT INTO users (name, email, password, role, tasks)
      VALUES (?, ?, ?, ?, ?)
    `, ['tech1', 'tech1@company.com', hashedPassword, 'technician', JSON.stringify([])]);

    console.log('Default users created:');
    console.log('   Manager: manager@company.com / password123');
    console.log('   Technician: tech1@company.com / password123');

  } catch (error) {
    console.error('Failed to create default users:', error.message);
    throw error;
  }
};

module.exports = {
  pool,
  query,
  testConnection,
  initializeDatabase
};
