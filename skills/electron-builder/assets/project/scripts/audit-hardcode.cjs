const fs = require('node:fs');
const path = require('node:path');
const rules = [
  /(?:demo|mock|fake|sample|simulate|fixture)\w*/i,
  /return\s+(?:true\b|\{\s*(?:ok|success):\s*true\s*\})/,
  /(?:return|=|=>)\s*\[\s*(?:\{|['"])/,
  /(?:rights|permissions)\s*:\s*\w+\s*===?\s*\d/,
  /(?:if|case)\s*.*['"](?:TEST[_-]|[A-Z]\d+)/i
];
function flag(file, line, reason) {
  console.error(file + ':' + line, reason);
  process.exitCode = 1;
}
for (const root of ['src', 'shared', 'electron', 'test', 'dist']) {
  if (!fs.existsSync(root)) continue;
  for (const name of fs.readdirSync(root, { recursive: true })) {
    const file = path.join(root, name);
    if (!fs.statSync(file).isFile()) continue;
    if (root === 'dist') {
      if (/fixture|provider-adapter|\.sqlite$|\.sql$|(^|[\\/])test[\\/]/i.test(name)) flag(file, 1, 'test asset');
      continue;
    }
    if (!/\.[cm]?[jt]sx?$/.test(name)) continue;
    const source = fs.readFileSync(file, 'utf8');
    if (root === 'test' || /\.(test|spec)\./.test(name)) {
      if (/\b(?:mockRepository|mockProvider|demoData)\b|(?:lookup|findAll|list)\s*:\s*async\s*\([^)]*\)\s*=>\s*(?:new Map|\[)/i.test(source))
        flag(file, 1, 'review fixed repository or provider output');
      for (const match of source.matchAll(/\b(?:it|test|describe)\.(skip|todo|only)\b|(?:skip|only|todo):\s*true|assert\.equal\((true|false),\s*\2\)/g))
        flag(file, source.slice(0, match.index).split('\n').length, match[0]);
      for (const part of source.split(/^\s*(?:test|it)\s*\(/m).slice(1))
        if (!/\b(?:assert|expect)\s*[.(]/.test(part)) flag(file, 1, 'check assertions: ' + part.slice(0, 50));
    } else {
      source.split('\n').forEach((line, i) => {
        if (rules.some(rule => rule.test(line))) flag(file, i + 1, 'review possible hardcode');
      });
    }
  }
}
