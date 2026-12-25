import Database from 'better-sqlite3'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
fs.mkdirSync(dataDir, { recursive: true })

export const dbPath = path.join(dataDir, 'museum.sqlite')
export const db = new Database(dbPath)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      handle TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      bio TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      role TEXT DEFAULT 'member',
      joined_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS publications (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      theme TEXT NOT NULL,
      year TEXT DEFAULT '',
      medium TEXT DEFAULT '',
      dimensions TEXT DEFAULT '',
      location TEXT DEFAULT '',
      description TEXT DEFAULT '',
      historical_context TEXT DEFAULT '',
      artistic_analysis TEXT DEFAULT '',
      provenance TEXT DEFAULT '',
      license TEXT DEFAULT 'Domaine public / Collection utilisateur',
      image_url TEXT NOT NULL,
      shares INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS likes (
      user_id TEXT NOT NULL,
      publication_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, publication_id),
      FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id TEXT NOT NULL,
      publication_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, publication_id),
      FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS collections (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      theme TEXT NOT NULL,
      cover_image TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS collection_items (
      collection_id TEXT NOT NULL,
      publication_id TEXT NOT NULL,
      position INTEGER DEFAULT 0,
      PRIMARY KEY (collection_id, publication_id),
      FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
      FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS collection_saves (
      user_id TEXT NOT NULL,
      collection_id TEXT NOT NULL,
      PRIMARY KEY (user_id, collection_id),
      FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      publication_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      reporter_id TEXT,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'open',
      created_at TEXT NOT NULL
    );
  `)
}
