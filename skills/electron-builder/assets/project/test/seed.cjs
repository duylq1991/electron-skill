const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

module.exports = directory => {
  const db = new DatabaseSync(path.join(directory, 'fixture.sqlite'));
  try {
    db.exec(fs.readFileSync(path.join(__dirname, 'fixtures/notes.sql'), 'utf8'));
    return db.prepare('SELECT body FROM edits ORDER BY seq').all().map(row => row.body);
  } finally { db.close(); }
};
