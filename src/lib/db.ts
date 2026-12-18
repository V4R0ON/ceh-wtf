import mysql from "mysql2/promise";

const globalForDb = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
  tablesEnsured?: boolean;
};

export type UserRole = "user" | "support" | "head_admin" | "owner";

const SUPER_OWNERS = new Set(["1188494987520909422", "mohoosolo@gmail.com"]);

export function resolveUserRole(identifier: string, dbRole?: string | null): UserRole {
  if (SUPER_OWNERS.has(identifier) || dbRole === "owner") return "owner";
  if (dbRole === "head_admin") return "head_admin";
  if (dbRole === "support") return "support";
  return "user";
}

export function getDbPool(): mysql.Pool {
  if (!globalForDb.mysqlPool) {
    globalForDb.mysqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 8000,
    });
  }
  return globalForDb.mysqlPool;
}

export async function ensureAuthTables() {
  if (globalForDb.tablesEnsured) return;
  const pool = getDbPool();
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      provider ENUM('discord', 'gmail') NOT NULL,
      account_identifier VARCHAR(255) NOT NULL,
      display_name VARCHAR(120) NULL,
      avatar_url VARCHAR(512) NULL,
      role ENUM('user', 'support', 'head_admin', 'owner') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_provider_account (provider, account_identifier)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  await pool.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(512) NULL;`).catch(() => {});
  await pool.execute(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role ENUM('user', 'support', 'head_admin', 'owner') DEFAULT 'user';`).catch(() => {});

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS login_sessions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      session_token_hash CHAR(64) NOT NULL,
      ip_address VARCHAR(64) NOT NULL,
      user_agent VARCHAR(512) NOT NULL,
      device_fingerprint CHAR(64) NOT NULL,
      network_info VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME NOT NULL,
      INDEX idx_token_hash (session_token_hash),
      CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_token VARCHAR(160) NOT NULL UNIQUE,
      user_id INT NOT NULL,
      payment_method ENUM('egypt', 'g2a') NOT NULL,
      items_json TEXT NOT NULL,
      total_usd DECIMAL(14,2) NOT NULL,
      status ENUM('pending_upload', 'pending_review', 'completed', 'expired', 'closed') DEFAULT 'pending_upload',
      proof_hash CHAR(64) NULL,
      proof_meta VARCHAR(512) NULL,
      g2a_code VARCHAR(255) NULL,
      delivered_key VARCHAR(255) NULL,
      rating TINYINT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_order_token (order_token),
      CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS order_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      sender_user_id INT NOT NULL,
      sender_role VARCHAR(32) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_msg_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(180) NOT NULL,
      body TEXT NOT NULL,
      order_id INT NULL,
      is_read TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  globalForDb.tablesEnsured = true;
}
