import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '--noEmit'], {cwd: root, stdio: 'inherit'});
execFileSync(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--base=./'], {cwd: root, stdio: 'inherit'});

const dist = path.join(root, 'dist');
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
html = html.replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => '<script type="module">' + fs.readFileSync(path.join(dist, src), 'utf8').replace(/<\/script/gi, '<\\/script') + '</script>');
html = html.replace(/<link[^>]*href="([^"]+\.css)"[^>]*>/g, (_, href) => '<style>' + fs.readFileSync(path.join(dist, href), 'utf8') + '</style>');

const docs = path.join(root, 'docs');
fs.mkdirSync(docs, {recursive: true});
fs.writeFileSync(path.join(docs, 'index.html'), html);
fs.writeFileSync(path.join(docs, '.nojekyll'), '');

for (const name of ['admin.html', 'admin.js', 'data-validation.js']) {
  fs.copyFileSync(path.join(root, 'public', name), path.join(docs, name));
}
fs.copyFileSync(path.join(root, 'data/schedule.json'), path.join(docs, 'schedule.json'));

// Copy only referenced route map images from public/assets into docs/assets
const routePathsSrc = fs.readFileSync(path.join(root, 'src/routePaths.ts'), 'utf8');
const assetMatches = [...routePathsSrc.matchAll(/\.\/(assets\/[^\s'"`]+)/g)].map(m => m[1]);
const uniqueAssets = [...new Set(assetMatches)];
for (const rel of uniqueAssets) {
  const srcFile = path.join(root, 'public', rel);
  const dstFile = path.join(docs, rel);
  if (fs.existsSync(srcFile)) {
    fs.mkdirSync(path.dirname(dstFile), {recursive: true});
    fs.copyFileSync(srcFile, dstFile);
  }
}
console.log(`Built docs/ with ${uniqueAssets.length} route map assets.`);
