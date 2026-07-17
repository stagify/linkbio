#!/usr/bin/env node
/**
 * Gera um novo bio-link (site de cliente) a partir do sites/exemplo.
 * Uso: pnpm new:site <nome-do-cliente>
 * Depois: pnpm install && pnpm --filter <nome> dev
 */
import { cp, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sitesDir = join(root, 'sites');

const raw = process.argv[2];
if (!raw) {
  console.error('Uso: pnpm new:site <nome-do-cliente>');
  process.exit(1);
}
const name = raw.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
const dest = join(sitesDir, name);

if (existsSync(dest)) {
  console.error(`Ja existe um site em sites/${name}`);
  process.exit(1);
}

const template = join(sitesDir, 'exemplo');
await cp(template, dest, {
  recursive: true,
  filter: (src) => !src.includes(`${name}/node_modules`) && !src.includes('exemplo/node_modules') && !src.includes('/dist'),
});

// ajusta o package.json do novo site
const pkgPath = join(dest, 'package.json');
const pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
pkg.name = name;
await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// ajusta o titulo do index.html
const htmlPath = join(dest, 'index.html');
let html = await readFile(htmlPath, 'utf8');
html = html.replace(/<title>.*<\/title>/, `<title>${name} — Links</title>`);
await writeFile(htmlPath, html);

console.log(`\n✓ Site criado em sites/${name}`);
console.log('  Proximo passo:');
console.log('    pnpm install');
console.log(`    pnpm --filter ${name} dev`);
console.log(`  Edite o conteudo em: sites/${name}/src/content.ts\n`);
