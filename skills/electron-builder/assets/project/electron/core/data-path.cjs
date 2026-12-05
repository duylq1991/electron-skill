const path = require('node:path');
function dataDirectory(app, packageName) {
  return app.isPackaged ? app.getPath('userData') : path.join(app.getPath('appData'), `${packageName}-dev`);
}
module.exports = { dataDirectory };
