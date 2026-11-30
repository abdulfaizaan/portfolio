import Database from 'better-sqlite3';
import path from 'node:path';

let db;

const SEED_PROJECTS = [
  {
    name: 'Career Compass',
    category: 'WEB APPLICATION',
    description:
      'A student career platform bringing learning paths, opportunities, and progress into one focused workspace.',
    tags: 'React, Spring Boot, PostgreSQL',
    year: '2026',
    sort_order: 1,
  },
  {
    name: 'VerityPay',
    category: 'SAAS CONCEPT',
    description:
      'A payment state and verification layer designed to make transaction events easier to track and reconcile.',
    tags: 'Python, FastAPI, Payments',
    year: '2026',
    sort_order: 2,
  },
  {
    name: 'Queue Cure',
    category: 'PRODUCT BUILD',
    description:
      'A lightweight appointment and queue experience that helps reduce uncertainty for customers and staff.',
    tags: 'JavaScript, Node.js, UX',
    year: '2025',
    sort_order: 3,
  },
  {
    name: 'PhishGuard AI',
    category: 'AI EXPERIMENT',
    description:
      'An educational security tool concept for identifying suspicious messages and explaining common warning signs.',
    tags: 'Python, ML, Security',
    year: '2025',
    sort_order: 4,
  },
];

const SEED_PROFILE = {
  display_name: 'Abdul Faizaan',
  title: 'Web Developer · CSE Undergraduate',
  email: 'hello@example.com',
  location: 'Punjab, India',
  bio: 'I build thoughtful web experiences and useful software.',
  github: 'github.com/your-handle',
  linkedin: 'linkedin.com/in/your-handle',
};

function init(conn) {
  conn.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      tags TEXT DEFAULT '',
      year TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      type TEXT DEFAULT '',
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      display_name TEXT DEFAULT '',
      title TEXT DEFAULT '',
      email TEXT DEFAULT '',
      location TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      github TEXT DEFAULT '',
      linkedin TEXT DEFAULT ''
    );
  `);

  if (conn.prepare('SELECT COUNT(*) AS n FROM projects').get().n === 0) {
    const insert = conn.prepare(
      'INSERT INTO projects (name, category, description, tags, year, sort_order) VALUES (@name, @category, @description, @tags, @year, @sort_order)'
    );
    for (const p of SEED_PROJECTS) insert.run(p);
  }

  if (conn.prepare('SELECT COUNT(*) AS n FROM profile').get().n === 0) {
    conn
      .prepare(
        'INSERT INTO profile (id, display_name, title, email, location, bio, github, linkedin) VALUES (1, @display_name, @title, @email, @location, @bio, @github, @linkedin)'
      )
      .run(SEED_PROFILE);
  }
}

export function getDb() {
  if (!db) {
    const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data.db');
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    init(db);
  }
  return db;
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

export function getProjects() {
  return getDb()
    .prepare('SELECT * FROM projects ORDER BY sort_order, id')
    .all();
}

export function addProject({ name, category, description, tags = '', year = '' }) {
  const max = getDb().prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM projects').get().m;
  const info = getDb()
    .prepare(
      'INSERT INTO projects (name, category, description, tags, year, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(name, category, description, tags, year, max + 1);
  return info.lastInsertRowid;
}

export function deleteProject(id) {
  return getDb().prepare('DELETE FROM projects WHERE id = ?').run(id).changes;
}

export function getInquiries() {
  return getDb().prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
}

export function addInquiry({ name, email, type = '', message }) {
  const info = getDb()
    .prepare('INSERT INTO inquiries (name, email, type, message) VALUES (?, ?, ?, ?)')
    .run(name, email, type, message);
  return info.lastInsertRowid;
}

export function markInquiryRead(id) {
  return getDb().prepare('UPDATE inquiries SET is_read = 1 WHERE id = ?').run(id).changes;
}

export function deleteInquiry(id) {
  return getDb().prepare('DELETE FROM inquiries WHERE id = ?').run(id).changes;
}

export function getProfile() {
  return getDb().prepare('SELECT * FROM profile WHERE id = 1').get();
}

export function updateProfile(fields) {
  const allowed = ['display_name', 'title', 'email', 'location', 'bio', 'github', 'linkedin'];
  const keys = allowed.filter((k) => k in fields);
  if (keys.length === 0) return 0;
  const sql = `UPDATE profile SET ${keys.map((k) => `${k} = @${k}`).join(', ')} WHERE id = 1`;
  const values = {};
  for (const k of keys) values[k] = String(fields[k] ?? '');
  return getDb().prepare(sql).run(values).changes;
}
