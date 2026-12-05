const fs = require('node:fs/promises');
const path = require('node:path');
function createNotesRepository(directory) {
  const file = path.join(directory, 'notes.json');
  let queue = Promise.resolve();
  return {
    async read() {
      await queue;
      try {
        const saved = JSON.parse(await fs.readFile(file, 'utf8'));
        if (typeof saved.text !== 'string') throw new Error('Invalid stored note.');
        return saved.text;
      } catch (error) { if (error.code === 'ENOENT') return ''; throw error; }
    },
    write(text) {
      const operation = queue.then(async () => {
        await fs.mkdir(directory, { recursive: true });
        await fs.writeFile(`${file}.tmp`, JSON.stringify({ text }), 'utf8');
        await fs.rename(`${file}.tmp`, file);
      });
      queue = operation.catch(() => {});
      return operation;
    }
  };
}
module.exports = { createNotesRepository };
