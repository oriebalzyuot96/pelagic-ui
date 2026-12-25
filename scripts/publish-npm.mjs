// Publishes every package to npm from this computer, for when the Release workflow has no NPM_TOKEN.
//   npm run release:check && node scripts/publish-npm.mjs [--dry-run]
// Signs you in first if needed (npm opens the browser). Versions already on npm are skipped, so it is safe to run again.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dry = process.argv.includes('--dry-run');
const run = (cmd) => execSync(cmd, { cwd: root, stdio: 'inherit' });
const quiet = (cmd) => {
  try {
    return execSync(cmd, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
};

if (!dry && !quiet('npm whoami')) run('npm login');
// Core first: the others depend on it. Angular publishes its ng-packagr output.
for (const p of ['core', 'illustrations', 'icons', 'react', 'vue', 'svelte', 'astro', 'react-native', 'three', 'angular/dist', 'pelagic']) {
  const dir = `./packages/${p}`;
  if (!existsSync(`${root}packages/${p}/package.json`)) throw new Error(`${dir} is not built: run npm run release:check first`);
  const { name, version } = JSON.parse(readFileSync(`${root}packages/${p}/package.json`, 'utf8'));
  if (quiet(`npm view ${name}@${version} version`) === version) console.log(`${name}@${version} is already on npm`);
  else run(`npm publish ${dir} --access public --ignore-scripts${dry ? ' --dry-run' : ''}`);
}
