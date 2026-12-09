import fs from "fs";
import path from "path";
import mysql, { RowDataPacket } from "mysql2/promise";
import { env } from "./env";
import { hashPassword } from "../utils/password";
import db from "./database";

let dbInitialized = false;
let initPromise: Promise<boolean> | null = null;

async function ensureActivitySchema(): Promise<void> {
  const columnsToAdd: Array<{ name: string; definition: string }> = [
    { name: "login_count", definition: "INT NOT NULL DEFAULT 0" },
    { name: "logout_count", definition: "INT NOT NULL DEFAULT 0" },
    { name: "order_count", definition: "INT NOT NULL DEFAULT 0" },
    { name: "total_spent", definition: "DECIMAL(12,2) NOT NULL DEFAULT 0.00" },
    { name: "last_login_at", definition: "DATETIME NULL" },
    { name: "last_logout_at", definition: "DATETIME NULL" },
  ];

  for (const col of columnsToAdd) {
    const [exists] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS cnt FROM information_schema.columns
       WHERE table_schema = ? AND table_name = 'users' AND column_name = ?`,
      [env.dbName, col.name]
    );
    if (Number(exists[0]?.cnt || 0) === 0) {
      await db.query(`ALTER TABLE users ADD COLUMN ${col.name} ${col.definition}`);
    }
  }

  await db.query(`
    CREATE TABLE IF NOT EXISTS user_activity_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      user_name VARCHAR(150) NOT NULL,
      user_email VARCHAR(150) NOT NULL,
      user_role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
      action_type ENUM('register', 'login', 'logout', 'add_to_cart', 'checkout', 'payment') NOT NULL,
      description TEXT NULL,
      ip_address VARCHAR(60) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
}

async function runInitialization(): Promise<boolean> {
  try {
    const rootConn = await mysql.createConnection({
      host: env.dbHost,
      user: env.dbUser,
      password: env.dbPassword,
      port: env.dbPort,
      multipleStatements: true,
    });

    await rootConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );

    const [tables] = await rootConn.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS cnt FROM information_schema.tables WHERE table_schema = ? AND table_name = 'users'`,
      [env.dbName]
    );

    const hasUsersTable = Number(tables[0]?.cnt || 0) > 0;
    if (!hasUsersTable) {
      const sqlCandidates = [
        path.resolve(process.cwd(), "../db.sql"),
        path.resolve(__dirname, "../../../db.sql"),
      ];
      const sqlPath = sqlCandidates.find((p) => fs.existsSync(p));
      if (sqlPath) {
        let sqlContent = fs.readFileSync(sqlPath, "utf8");
        sqlContent = sqlContent
          .replace(/^\s*CREATE DATABASE IF NOT EXISTS\s+[^;\n]+;/gim, "")
          .replace(/^\s*USE\s+[^;\n]+;/gim, "");
        await rootConn.query(`USE \`${env.dbName}\`;\n${sqlContent}`);
        console.log(`Database schema & seed data initialized into ${env.dbName}!`);
      }
    }

    await rootConn.end();

    await ensureActivitySchema();

    const demoHash = await hashPassword("password123");
    const [existingUsers] = await db.query<RowDataPacket[]>(
      "SELECT email FROM users WHERE email IN ('admin@fashora.id', 'customer@fashora.id')"
    );
    const existingSet = new Set(existingUsers.map((u) => u.email));

    if (!existingSet.has("admin@fashora.id")) {
      await db.query(
        `INSERT INTO users (name, email, phone, password_hash, role, gender, is_active)
         VALUES ('Admin Fashora', 'admin@fashora.id', '081200000001', ?, 'admin', 'Laki-laki', TRUE)`,
        [demoHash]
      );
    } else {
      await db.query(
        "UPDATE users SET password_hash = ?, role = 'admin', is_active = TRUE WHERE email = 'admin@fashora.id'",
        [demoHash]
      );
    }

    if (!existingSet.has("customer@fashora.id")) {
      await db.query(
        `INSERT INTO users (name, email, phone, password_hash, role, gender, is_active)
         VALUES ('Nayla Putri', 'customer@fashora.id', '081234567890', ?, 'customer', 'Perempuan', TRUE)`,
        [demoHash]
      );
    } else {
      await db.query(
        "UPDATE users SET password_hash = ?, is_active = TRUE WHERE email = 'customer@fashora.id'",
        [demoHash]
      );
    }

    const [allUsers] = await db.query<RowDataPacket[]>("SELECT id FROM users");
    for (const u of allUsers) {
      await db.query("INSERT IGNORE INTO carts (user_id) VALUES (?)", [u.id]);
      await db.query("INSERT IGNORE INTO wishlists (user_id) VALUES (?)", [u.id]);
    }

    dbInitialized = true;
    return true;
  } catch (error) {
    console.warn(
      "Database initialization skipped/failed:",
      error instanceof Error ? error.message : error
    );
    return false;
  } finally {
    initPromise = null;
  }
}

export async function initializeDatabase(): Promise<boolean> {
  if (dbInitialized) return true;
  if (!initPromise) {
    initPromise = runInitialization();
  }
  return initPromise;
}
