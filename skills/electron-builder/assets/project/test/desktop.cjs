const { app } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { setTimeout: delay } = require('node:timers/promises');
const root = process.argv.at(-1);
for (const key of ['appData', 'userData', 'sessionData']) app.setPath(key, root);
app.once('browser-window-created', async (_, win) => {
  const web = win.webContents;
  async function waitFor(expression) {
    for (let i = 0; i < 100; i++) {
      if (await web.executeJavaScript(expression)) return;
      await delay(100);
    }
    throw Error(expression);
  }
  try {
    await once(web, 'did-finish-load');
    await waitFor("!!document.querySelector('textarea:enabled')");
    await web.executeJavaScript("document.querySelector('textarea').focus()");
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(path.join(root, 'fixture.sqlite'), { readOnly: true });
    const { body } = db.prepare('SELECT body FROM edits WHERE seq = 1').get();
    db.close();
    await web.insertText(body);
    await waitFor("document.querySelector('[role=status]').textContent === 'Đã lưu trên máy'");
    const loaded = once(web, 'did-finish-load');
    web.reload();
    await loaded;
    await waitFor("!!document.querySelector('textarea:enabled')");
    fs.writeFileSync(path.join(root, 'observed'), await web.executeJavaScript("document.querySelector('textarea').value"));
    app.exit(0);
  } catch (error) { console.error(error); app.exit(1); }
});
require('../electron/main.cjs');
