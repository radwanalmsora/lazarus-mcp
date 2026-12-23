// Usage: node scripts/setup.js <github-user> <npm-user>
import { readFileSync, writeFileSync } from 'node:fs';
const [gh, npm] = process.argv.slice(2);
if (![gh, npm].every(v => /^[A-Za-z0-9_-]+$/.test(v ?? ''))) {
  console.error('Usage: node scripts/setup.js <github-user> <npm-user>');
  process.exit(1);
}
for (const f of ['package.json', 'server.json', 'README.md', 'docs/PACKAGES.md']) {
  writeFileSync(f, readFileSync(f, 'utf8').replaceAll('YOUR_GITHUB_USER', gh).replaceAll('YOUR_NPM_USER', npm.toLowerCase()));
}
console.log('Updated.');
