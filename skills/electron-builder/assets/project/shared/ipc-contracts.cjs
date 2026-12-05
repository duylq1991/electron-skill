const IPC = Object.freeze({ read: 'notes:read', write: 'notes:write', close: 'app:save-and-close', closing: 'app:closing' });
function validateNote(text) {
  if (typeof text !== 'string' || text.length > 100000) {
    const error = new Error('Ghi chú phải là văn bản tối đa 100.000 ký tự.');
    error.code = 'VALIDATION_ERROR'; throw error;
  }
  return text;
}
module.exports = { IPC, validateNote };
