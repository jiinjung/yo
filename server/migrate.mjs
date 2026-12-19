import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Sites journals hosted migrations. This journal provides the same apply-once
// behavior for the persistent local SQLite database.
export function migrate(db, directory = new URL('./drizzle/', import.meta.url)) {
  const folder = directory instanceof URL ? fileURLToPath(directory) : directory;
  db.exec('CREATE TABLE IF NOT EXISTS _local_migrations (name TEXT PRIMARY KEY)');
  const files = readdirSync(folder).filter((name) => /^\d+_.+\.sql$/.test(name)).sort();
  for (const name of files) {
    if (db.prepare('SELECT 1 FROM _local_migrations WHERE name = ?').get(name)) continue;
    db.exec('BEGIN');
    try {
      db.exec(readFileSync(join(folder, name), 'utf8'));
      db.prepare('INSERT INTO _local_migrations (name) VALUES (?)').run(name);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}

export function databaseBinding(db) {
  return {
    prepare(sql) {
      return { bind(...args) { return { sql, args }; } };
    },
    batch(statements) {
      db.exec('BEGIN');
      try {
        const results = statements.map(({ sql, args }) => ({ results: db.prepare(sql).all(...args) }));
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
