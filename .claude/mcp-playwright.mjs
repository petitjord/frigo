/* Lance le serveur Playwright, sous Windows comme ailleurs (npx y est un script .cmd). */
import { spawn } from 'node:child_process';
const win = process.platform === 'win32', a = ['-y', '@playwright/mcp@latest', '--headless'];
const p = spawn(win ? 'cmd' : 'npx', win ? ['/c', 'npx', ...a] : a, { stdio: 'inherit' });
p.on('exit', c => process.exit(c ?? 1)); p.on('error', e => { console.error(e.message); process.exit(1); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => p.kill(s));
