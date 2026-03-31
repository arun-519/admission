const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error('Failed to open database:', err.message);
    process.exit(1);
  }
});

function run() {
  db.all("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';", [], (err, tables) => {
    if (err) return console.error('Error listing tables:', err.message);
    if (!tables || tables.length === 0) {
      console.log('No user tables found in', dbPath);
      db.close();
      return;
    }
    console.log('Tables found:', tables.map(t => t.name).join(', '));

    const tableNames = tables.map(t => t.name);
    (async () => {
      for (const name of tableNames) {
        await new Promise((resolve) => {
          db.all(`SELECT * FROM ${name} LIMIT 5;`, [], (err2, rows) => {
            if (err2) {
              console.error(`Error reading from ${name}:`, err2.message);
            } else {
              console.log(`\nRows from ${name}:`, rows.length ? rows : '[no rows]');
            }
            resolve();
          });
        });
      }
      db.close();
    })();
  });
}

run();
