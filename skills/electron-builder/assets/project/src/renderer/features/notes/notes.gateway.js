async function unwrap(promise) {
  const result = await promise;
  if (!result.ok) throw new Error(result.message);
  return result.data;
}
export const notesGateway = {
  read: () => unwrap(window.notes.read()),
  save: text => unwrap(window.notes.save(text)),
  close: text => unwrap(window.notes.close(text)),
  onClose: callback => window.notes.onClose(callback)
};
