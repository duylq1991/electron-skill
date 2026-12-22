#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const args = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i], value = process.argv[i + 1];
  if (!['--destination', '--name', '--product'].includes(key) || !value || value.startsWith('--') || args[key]) throw new Error('Usage: create-project.cjs --destination PATH --name npm-name --product PRODUCT');
  args[key] = value;
}
if (!args['--destination'] || !/^[a-z][a-z0-9-]{0,63}$/.test(args['--name'] || '') || !args['--product']) throw new Error('Supply destination, lowercase npm name and product name.');
const skill = path.resolve(__dirname, '..'), destination = path.resolve(args['--destination']);
if (fs.existsSync(destination)) throw new Error('Destination exists; refusing to overwrite an existing project.');
const relative = path.relative(skill, destination);
if (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative)) throw new Error('Create app outside the skill source.');
fs.cpSync(path.join(skill, 'assets/project'), destination, { recursive: true });
fs.cpSync(path.join(skill, 'roles'), path.join(destination, 'roles'), { recursive: true });
fs.mkdirSync(path.join(destination, 'docs'), { recursive: true });
fs.copyFileSync(path.join(skill, 'assets/unit-template.md'), path.join(destination, 'docs/unit-template.md'));
for (const name of ['acceptance', 'testing', 'no-hardcode', 'architecture']) {
  fs.copyFileSync(path.join(skill, 'references', name + '.md'), path.join(destination, 'docs', name + '.md'));
}
const pkg = JSON.parse(fs.readFileSync(path.join(destination, 'package.json'), 'utf8'));
pkg.name = args['--name']; pkg.productName = args['--product'];
fs.writeFileSync(path.join(destination, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
const lockFile = path.join(destination, 'package-lock.json');
if (fs.existsSync(lockFile)) {
  const lock = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
  lock.name = pkg.name;
  if (lock.packages?.['']) lock.packages[''].name = pkg.name;
  fs.writeFileSync(lockFile, JSON.stringify(lock, null, 2) + '\n');
}
console.log(JSON.stringify({ project: destination, next: ['npm install', 'npm run dev', 'npm run check', 'npm test', 'npm run build', 'npm run preview'], remoteCreated: false, dependenciesInstalled: false }, null, 2));
