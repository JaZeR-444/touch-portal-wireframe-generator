import sqlite3InitModule from '@sqlite.org/sqlite-wasm';

const SCHEMA_VERSION = 1;

let db = null;

sqlite3InitModule({
  print: console.log,
  printErr: console.error,
}).then((sqlite3) => {
  try {
    console.log('Running SQLite3 version', sqlite3.version.libVersion);

    if ('opfs' in sqlite3) {
      db = new sqlite3.oo1.OpfsDb('/touch_portal_designer.sqlite3', 'c');
      console.log('OPFS Database initialized at path:', db.filename);
    } else {
      console.warn('OPFS is not supported, falling back to temporary in-memory DB');
      db = new sqlite3.oo1.DB();
    }

    applyPragmas();
    runMigrations();

    postMessage({ type: 'READY' });
  } catch (err) {
    postMessage({ type: 'ERROR', message: err.message });
  }
}).catch((err) => {
  postMessage({ type: 'ERROR', message: `Initialization failed: ${err.message}` });
});

// Must be re-applied on every connection open — SQLite does not persist these.
function applyPragmas() {
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('PRAGMA journal_mode = WAL');
}

function runMigrations() {
  let currentVersion = 0;
  db.exec({
    sql: 'PRAGMA user_version',
    rowMode: 'object',
    callback: (row) => { currentVersion = row.user_version; }
  });

  if (currentVersion >= SCHEMA_VERSION) return;

  db.transaction(() => {
    if (currentVersion < 1) {
      db.exec(`
        CREATE TABLE IF NOT EXISTS layouts (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          config TEXT NOT NULL,
          sections TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS layout_previews (
          layout_id TEXT PRIMARY KEY,
          mime_type TEXT NOT NULL,
          file_data BLOB NOT NULL,
          FOREIGN KEY(layout_id) REFERENCES layouts(id) ON DELETE CASCADE
        );
      `);
    }
    // Future migrations go here as additional `if (currentVersion < N)` blocks.
    db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  });
}

// Handle messages from main UI thread
onmessage = function (e) {
  const { type, payload, messageId } = e.data;

  if (!db) {
    postMessage({ type: 'ERROR', messageId, message: 'Database not initialized yet.' });
    return;
  }

  try {
    switch (type) {
      case 'SAVE_LAYOUT': {
        const { layoutId, title, config, sections, fileBlob, mimeType } = payload;
        
        // Use a transaction to write layout and file atomically
        db.transaction(() => {
          // Insert or replace layout
          db.exec({
            sql: 'INSERT OR REPLACE INTO layouts (id, title, config, sections, updated_at) VALUES (?, ?, ?, ?, ?)',
            bind: [layoutId, title, JSON.stringify(config), JSON.stringify(sections), Date.now()]
          });

          // Insert preview file BLOB if provided
          if (fileBlob) {
            db.exec({
              sql: 'INSERT OR REPLACE INTO layout_previews (layout_id, mime_type, file_data) VALUES (?, ?, ?)',
              bind: [
                layoutId,
                mimeType || 'image/png',
                new Uint8Array(fileBlob) // Stores raw Uint8Array/BLOB in SQLite
              ]
            });
          }
        });

        postMessage({ type: 'SUCCESS', messageId, payload: { layoutId } });
        break;
      }

      case 'LOAD_LAYOUT': {
        const { layoutId } = payload;
        const result = { layout: null, file: null };

        // Query layout JSON
        db.exec({
          sql: 'SELECT * FROM layouts WHERE id = ?',
          bind: [layoutId],
          rowMode: 'object',
          callback: (row) => {
            result.layout = {
              id: row.id,
              title: row.title,
              config: JSON.parse(row.config),
              sections: JSON.parse(row.sections),
              updatedAt: row.updated_at
            };
          }
        });

        // Query layout preview file BLOB if it exists
        db.exec({
          sql: 'SELECT file_data, mime_type FROM layout_previews WHERE layout_id = ?',
          bind: [layoutId],
          rowMode: 'object',
          callback: (row) => {
            result.file = {
              data: row.file_data, // Will be returned as Uint8Array
              mimeType: row.mime_type
            };
          }
        });

        postMessage({ type: 'SUCCESS', messageId, payload: result });
        break;
      }

      case 'LIST_LAYOUTS': {
        const list = [];
        db.exec({
          sql: 'SELECT id, title, updated_at FROM layouts ORDER BY updated_at DESC',
          rowMode: 'object',
          callback: (row) => {
            list.push({
              id: row.id,
              title: row.title,
              updatedAt: row.updated_at
            });
          }
        });
        postMessage({ type: 'SUCCESS', messageId, payload: list });
        break;
      }

      case 'DELETE_LAYOUT': {
        const { layoutId } = payload;
        db.transaction(() => {
          db.exec({
            sql: 'DELETE FROM layout_previews WHERE layout_id = ?',
            bind: [layoutId]
          });
          db.exec({
            sql: 'DELETE FROM layouts WHERE id = ?',
            bind: [layoutId]
          });
        });
        postMessage({ type: 'SUCCESS', messageId });
        break;
      }

      default:
        throw new Error(`Unknown action type: ${type}`);
    }
  } catch (error) {
    postMessage({ type: 'ERROR', messageId, message: error.message });
  }
};
