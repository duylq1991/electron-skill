const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

test('fixture persists in SQLite and rejects duplicate edit keys', t => {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'notes-db-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  require('./seed.cjs')(root);
  const db = new DatabaseSync(path.join(root, 'fixture.sqlite'));
  try {
    assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
    assert.equal(db.prepare('SELECT COUNT(DISTINCT body) AS n FROM edits').get().n, 2);
    assert.throws(() => db.exec('INSERT INTO edits SELECT * FROM edits'), /UNIQUE/);
  } finally { db.close(); }
});
