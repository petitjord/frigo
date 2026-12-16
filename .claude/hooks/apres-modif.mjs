/* Après chaque modification d'un fichier de l'appli : contrôle rapide. En cas d'échec, le message revient à Claude (code 2). */
import { spawnSync } from 'node:child_process';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
let t = ''; for await (const m of process.stdin) t += m;
let fichier = ''; try { fichier = basename((JSON.parse(t).tool_input?.file_path || '').replaceAll('\\', '/')); } catch {}
/* les numéros de version changent fichier par fichier : on ne contrôle que ce qui porte du code */
if (!['index.html', 'sw.js', 'manifest.webmanifest', 'rapide.mjs'].includes(fichier)) process.exit(0);
const r = spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), '../../tests/rapide.mjs')], { encoding: 'utf8' });
if (r.status) { console.error((r.stderr || r.stdout) + '\nCorrige avant de continuer. Pour un changement de version, utilise le skill publier-frigo.'); process.exit(2); }
