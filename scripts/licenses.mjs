import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).sort();
const out = [];
for (const name of names) {
  const file = join(root, 'node_modules', name, 'package.json');
  if (!existsSync(file)) continue;
  const meta = JSON.parse(readFileSync(file, 'utf8'));
  const license = typeof meta.license === 'string' ? meta.license : meta.license?.type ?? 'see package';
  out.push({ name, version: meta.version ?? '', license });
}
writeFileSync(join(root, 'src', 'licenses.json'), `${JSON.stringify(out, null, 2)}\n`);
console.log(`licenses.json: ${out.length} packages`);
