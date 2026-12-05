const { validateNote } = require('../../../shared/ipc-contracts.cjs');
function createNotesService(repository) {
  return { read: () => repository.read(), save: text => repository.write(validateNote(text)) };
}
module.exports = { createNotesService };
