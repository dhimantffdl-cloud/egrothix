import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'egrothix.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  const schemaPath = path.resolve(process.cwd(), 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);

  // Seed default admin account if not present (no public admin registration)
  const adminEmail = 'egrothix@gmail.com';
  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'EGrothix@2026!';
    const hash = bcrypt.hashSync(initialPassword, 12);
    db.prepare(
      `INSERT INTO users (name, email, mobile, company, password_hash, role, email_verified)
       VALUES (?, ?, ?, ?, ?, 'admin', 1)`
    ).run('EGrothix Admin', adminEmail, '9413254777', 'EGrothix', hash);
  }
}

export default db;
