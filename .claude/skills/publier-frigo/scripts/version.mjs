/* node version.mjs 2.3.0 : met le numéro dans index.html, sw.js, manifest.webmanifest et README.md */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const v = process.argv[2], racine = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const stop = m => { console.error(m); process.exit(1); };
if (!/^\d+\.\d+\.\d+$/.test(v || '')) stop('Numéro attendu, par exemple 2.3.0');
const lire = f => readFileSync(join(racine, f), 'utf8');
if (lire('CHANGELOG.md').match(/^## (\d\S*)/m)?.[1] !== v) stop(`Ajoute d'abord « ## ${v} — date » en haut de CHANGELOG.md`);
const R = { 'index.html': /(const VERSION=')[^']+/, 'sw.js': /(const C='frigo-)[^']+/, 'manifest.webmanifest': /("version"\s*:\s*")[^"]+/, 'README.md': /(^# Frigo — v)\S+/m };
const neufs = Object.entries(R).map(([f, r]) => { const s = lire(f); if (!r.test(s)) stop(`Numéro introuvable dans ${f}`); return [f, s.replace(r, (_, a) => a + v)]; });
neufs.forEach(([f, s]) => writeFileSync(join(racine, f), s));
console.log(`Version ${v} dans ${neufs.map(x => x[0]).join(', ')}`);
