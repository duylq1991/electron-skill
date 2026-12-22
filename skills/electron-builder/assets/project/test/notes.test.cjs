const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createNotesRepository } = require('../electron/domains/notes/notes.repository.cjs');
const { createNotesService } = require('../electron/domains/notes/notes.service.cjs');
const { IPC } = require('../shared/ipc-contracts.cjs');
test('notes persist and concurrent saves preserve the last accepted edit', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'electron-notes-test-'));
  try {
    const notes = createNotesService(createNotesRepository(directory));
    assert.equal(await notes.read(), '');
    const edits = require('./seed.cjs')(directory);
    await Promise.all(edits.map(text => notes.save(text)));
    const stored = JSON.parse(await fs.readFile(path.join(directory, 'notes.json'), 'utf8'));
    assert.equal(stored.text, 'Ghi chú tiếng Việt', 'last accepted edit must persist');
    assert.equal(await createNotesService(createNotesRepository(directory)).read(), 'Ghi chú tiếng Việt');
    assert.throws(() => notes.save({ text: 'invalid' }), /Ghi chú/);
    assert.equal(await notes.read(), 'Ghi chú tiếng Việt');
  } finally { await fs.rm(directory, { recursive: true }); }
});
test('contract has no duplicate channels; malformed stored data is not treated as empty', async () => {
  assert.equal(new Set(Object.values(IPC)).size, Object.keys(IPC).length);
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'electron-corrupt-test-'));
  try {
    await fs.writeFile(path.join(directory, 'notes.json'), '{broken');
    await assert.rejects(createNotesService(createNotesRepository(directory)).read());
  } finally { await fs.rm(directory, { recursive: true }); }
});
