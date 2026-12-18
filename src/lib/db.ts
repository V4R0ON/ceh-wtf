import mysql from "mysql2/promise";

const globalForDb = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
  tablesEnsured?: boolean;
  lastCleanupAt?: number;
};

export type UserRole = "user" | "support" | "head_admin" | "owner";

function parseEnvList(envValue: string | undefined, fallback: string[]): Set<string> {
  if (!envValue || !envValue.trim()) return new Set(fallback);
  return new Set(
    envValue
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

const SUPER_OWNER_GMAILS = parseEnvList(process.env.SUPER_OWNER_GMAILS, [
  "mohoosolo@gmail.com",
]);
const SUPER_OWNER_DISCORD_IDS = parseEnvList(process.env.SUPER_OWNER_DISCORD_IDS, [
  "1188494987520909422",
]);

export function isSuperOwner(
  provider: "discord" | "gmail" | string,
  identifier: string,
  providerUserId?: string | null
): boolean {
  if (provider === "gmail" && SUPER_OWNER_GMAILS.has(identifier.toLowerCase())) {
    return true;
  }
  if (provider === "discord") {
    if (providerUserId && SUPER_OWNER_DISCORD_IDS.has(providerUserId)) {
      return true;
    }
    if (SUPER_OWNER_DISCORD_IDS.has(identifier)) {
      return true;
    }
  }
  return false;
}

export function resolveUserRole(
  provider: "discord" | "gmail" | string,
  identifier: string,
  providerUserId?: string | null,
  dbRole?: string | null
): UserRole {
  if (isSuperOwner(provider, identifier, providerUserId) || dbRole === "owner") {
    return "owner";
  }
  if (dbRole === "head_admin") return "head_admin";
  if (dbRole === "support") return "support";
  return "user";
}

export function getDbPool(): mysql.Pool {
  if (!globalForDb.mysqlPool) {
    const useSsl = process.env.DB_SSL === "true";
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
      ...(useSsl
        ? {
            ssl: {
              rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
            },
          }
        : {}),
    });
  }
  return globalForDb.mysqlPool;
}

async function safeAlter(pool: mysql.Pool, sql: string) {
  try {
    await pool.execute(sql);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    // Ignore already-exists errors on MySQL 8 / MariaDB
    if (
      code === "ER_DUP_FIELDNAME" ||
      code === "ER_DUP_KEYNAME" ||
      code === "ER_CANT_DROP_FIELD_OR_KEY"
    ) {
      return;
    }
    // Swallow DDL permission errors if DB user lacks ALTER privilege
    if (code === "ER_TABLEACCESS_DENIED_ERROR" || code === "ER_DBACCESS_DENIED_ERROR") {
      return;
    }
  }
}

export async function ensureAuthTables() {
  if (globalForDb.tablesEnsured) return;
  const pool = getDbPool();
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      provider ENUM('discord', 'gmail') NOT NULL,
      account_identifier VARCHAR(255) NOT NULL,
      provider_user_id VARCHAR(128) NULL,
      display_name VARCHAR(120) NULL,
      avatar_url VARCHAR(512) NULL,
      role ENUM('user', 'support', 'head_admin', 'owner') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_provider_account (provider, account_identifier),
      INDEX idx_provider_uid (provider, provider_user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  await safeAlter(pool, `ALTER TABLE users ADD COLUMN avatar_url VARCHAR(512) NULL`);
  await safeAlter(
    pool,
    `ALTER TABLE users ADD COLUMN role ENUM('user', 'support', 'head_admin', 'owner') DEFAULT 'user'`
  );
  await safeAlter(pool, `ALTER TABLE users ADD COLUMN provider_user_id VARCHAR(128) NULL`);
  await safeAlter(
    pool,
    `ALTER TABLE users ADD INDEX idx_provider_uid (provider, provider_user_id)`
  );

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
      INDEX idx_expires_at (expires_at),
      CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  await safeAlter(pool, `ALTER TABLE login_sessions ADD INDEX idx_expires_at (expires_at)`);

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
      g2a_code VARCHAR(512) NULL,
      delivered_key VARCHAR(512) NULL,
      rating TINYINT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_order_token (order_token),
      UNIQUE KEY uq_proof_hash (proof_hash),
      CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  await safeAlter(pool, `ALTER TABLE orders ADD UNIQUE KEY uq_proof_hash (proof_hash)`);
  await safeAlter(pool, `ALTER TABLE orders MODIFY COLUMN g2a_code VARCHAR(512) NULL`);
  await safeAlter(pool, `ALTER TABLE orders MODIFY COLUMN delivered_key VARCHAR(512) NULL`);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS order_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      sender_user_id INT NOT NULL,
      sender_role VARCHAR(32) NOT NULL,
      is_sensitive TINYINT(1) DEFAULT 0,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_msg_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  await safeAlter(
    pool,
    `ALTER TABLE order_messages ADD COLUMN is_sensitive TINYINT(1) DEFAULT 0`
  );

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

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      actor_user_id INT NOT NULL,
      actor_role VARCHAR(32) NOT NULL,
      action VARCHAR(64) NOT NULL,
      target_type VARCHAR(32) NULL,
      target_id INT NULL,
      metadata_json VARCHAR(512) NULL,
      ip_address VARCHAR(64) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_audit_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  globalForDb.tablesEnsured = true;
}

export async function recordAuditLog(params: {
  actorUserId: number;
  actorRole: string;
  action: string;
  targetType?: string;
  targetId?: number | null;
  metadata?: Record<string, string | number | boolean | null>;
  ipAddress?: string;
}) {
  try {
    const pool = getDbPool();
    await pool.execute(
      `INSERT INTO admin_audit_logs
        (actor_user_id, actor_role, action, target_type, target_id, metadata_json, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        params.actorUserId,
        params.actorRole,
        params.action.slice(0, 64),
        params.targetType ? params.targetType.slice(0, 32) : null,
        params.targetId ?? null,
        params.metadata ? JSON.stringify(params.metadata).slice(0, 500) : null,
        params.ipAddress ? params.ipAddress.slice(0, 64) : null,
      ]
    );
  } catch {
    // Do not break user flow if audit insert fails
  }
}

export async function cleanupExpiredSessions() {
  const now = Date.now();
  if (globalForDb.lastCleanupAt && now - globalForDb.lastCleanupAt < 60 * 60 * 1000) {
    return;
  }
  globalForDb.lastCleanupAt = now;
  try {
    const pool = getDbPool();
    await pool.execute(`DELETE FROM login_sessions WHERE expires_at <= NOW()`);
  } catch {
    // non-fatal background housekeeping
  }
}
