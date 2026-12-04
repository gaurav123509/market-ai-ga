import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

const normalizeUser = (row) => row ? {
  _id: row.id,
  id: row.id,
  name: row.name,
  email: row.email,
  password: row.password,
  isVerified: Boolean(row.is_verified),
  otp: row.otp_code ? { code: row.otp_code, expiresAt: row.otp_expires_at } : undefined,
  save: async function() { return this; },
  comparePassword: async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, row.password);
  }
} : null;

const User = {
  findOne: async ({ email }) => normalizeUser(db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase())),

  findById: async (id) => normalizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(Number(id))),

  create: async ({ name, email, password, isVerified = true }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = db.prepare(`
      INSERT INTO users (name, email, password, is_verified)
      VALUES (?, ?, ?, ?)
    `).run(name.trim(), String(email).toLowerCase(), hashedPassword, isVerified ? 1 : 0);
    return normalizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid));
  }
};

export default User;
