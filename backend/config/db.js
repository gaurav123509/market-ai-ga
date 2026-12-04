import dotenv from 'dotenv';
dotenv.config();

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = process.env.SQLITE_DATA_DIR || path.join(__dirname, '..', 'data');
const dbPath = process.env.SQLITE_DB_PATH || path.join(dataDir, 'marketai.sqlite');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export const connectDB = async () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 1,
      otp_code TEXT,
      otp_expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_data TEXT NOT NULL,
      model TEXT NOT NULL DEFAULT 'groq',
      result TEXT NOT NULL,
      banner_urls TEXT,
      ad_copy TEXT,
      email_copy TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_campaigns_user_created
      ON campaigns(user_id, created_at DESC);
  `);

  console.log(`SQLite database: ${dbPath}`);
};

export default connectDB;
