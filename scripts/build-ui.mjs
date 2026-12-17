// Bundles the two Custom UI apps with esbuild. Output goes to static/<app>/build (not committed).
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
for (const app of ['panel', 'setup']) {
  const out = path.join(root, 'static', app, 'build');
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  await build({ entryPoints: [path.join(root, 'static', app, 'src/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: path.join(out, 'main.js') });
  fs.copyFileSync(path.join(root, 'static', app, 'src/index.html'), path.join(out, 'index.html'));
  fs.copyFileSync(path.join(root, 'static/shared/tokens.css'), path.join(out, 'tokens.css'));
}
console.log('ui built');
