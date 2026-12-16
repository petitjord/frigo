/* Ouvre Frigo dans un vrai navigateur, avec des données fictives et un faux Firebase. Rien ne part sur Internet. */
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

process.env.TZ = 'Europe/Paris';
export const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
/* playwright installé dans le projet, sinon à côté (FRIGO_PLAYWRIGHT = dossier du paquet) */
async function charger() {
  try { return (await import('playwright')).chromium; } catch {}
  if (process.env.FRIGO_PLAYWRIGHT) return createRequire(import.meta.url)(process.env.FRIGO_PLAYWRIGHT).chromium;
  console.error('Il manque Playwright. À faire une fois : npm install && npx playwright install chromium'); process.exit(3);
}
const chromium = await charger();
export const navigateur = await chromium.launch();

/* un mercredi, 10 h */
export const MAINTENANT = new Date(2026, 11, 16, 10);
export const jour = n => { const d = new Date(MAINTENANT); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const APP = 'export const getApps=()=>[];export const getApp=()=>({});export const initializeApp=()=>({});';
const FS = `const S=()=>JSON.parse(localStorage.getItem('__srv')||'{}'),E=s=>localStorage.setItem('__srv',JSON.stringify(s));
export const persistentLocalCache=()=>({}),initializeFirestore=()=>({}),getFirestore=()=>({}),doc=(d,...p)=>p,collection=(d,...p)=>p;
export const setDoc=async(p,o)=>{const s=S();s[p.at(-1)]=o;E(s)},deleteDoc=async p=>{const s=S();delete s[p.at(-1)];E(s)};
export const onSnapshot=(p,a,b)=>{const t=typeof a==='object',f=t?b:a;setTimeout(()=>{if(t){const s=S();f({metadata:{fromCache:false},forEach:g=>Object.entries(s).forEach(([id,v])=>g({id,data:()=>v}))})}else f({exists:()=>false})},50);return()=>{}};`;

export function donnees(partage = true) {
  const n = MAINTENANT.getTime(), I = {};
  [['Lait', 'frais', 1, 0], ['Pain de mie', 'pain', 0, 0], ['Bananes', 'fruits', 0, 0], ['Lessive', 'maison', 0, 0], ['Couches', 'enfant', 0, 0], ['Pâtes', 'epicerie', 0, 0], ['Beurre doux', 'frais', 0, 1], ['Tomates', 'fruits', 0, 1]]
    .forEach(([t, ry, u, p], i) => I['c' + i] = { k: 'c', t, ry, u: !!u, pris: !!p, by: 'Alex', ts: n - 9e6 + i });
  [['Payer la cantine', 0, jour(-2), ''], ['Sortir les poubelles', 1, jour(0), 's'], ['Appeler le plombier', 0, jour(0), ''], ['Rdv pédiatre', 'nous', jour(1), ''], ['Arroser les plantes', 1, '', ''], ['Trier les photos des vacances pour l’album de famille', 'nous', '', ''], ['Contrôle technique', 0, jour(12), '']]
    .forEach(([t, qui, ech, rep], i) => I['t' + i] = { k: 't', t, qui, ech, rep, fait: false, by: 'Alex', ts: n - 8e6 + i });
  [[-2, 's', 'Curry de lentilles'], [-1, 's', 'Pâtes au pesto'], [0, 'm', 'Restes'], [0, 's', 'Raclette'], [2, 's', 'Pizza maison'], [4, 'm', 'Poulet rôti']]
    .forEach(([d, s, plat]) => I[`r_${jour(d)}_${s}`] = { k: 'r', plat, ingr: ['Crème'], by: 'Sam', ts: n });
  I.n0 = { k: 'n', ti: 'Cadeaux de Noël', tx: 'Sam : livre de cuisine\nMamie : écharpe', pin: true, by: 'Alex', ts: n };
  I.n1 = { k: 'n', ti: 'Numéros utiles', tx: 'Médecin, crèche, plombier', pin: false, by: 'Sam', ts: n };
  [['lait, pain de mie, bananes', 'Alex', 'c|Courses +3|c0,c1,c2'], ['Rdv pédiatre demain', 'Sam', 't|À faire · nous deux · demain|t3'], ['mercredi soir raclette', 'Sam', 'r|Menu · ce soir|x']]
    .forEach(([tx, by, r], i) => I['m' + i] = { k: 'm', tx, rec: [r], ev: false, by, ts: n - 6e5 + i * 6e4 });
  const d = { 'frigo.porte': 1, 'frigo.cache': I, 'frigo.cfg': { noms: ['Alex', 'Sam'] }, 'frigo.moi': 0 };
  return partage ? { ...d, 'frigo.code': 'TESTcodeTESTcode1234', __srv: { ...I } } : d;
}
const TYPES = { html: 'text/html', js: 'text/javascript', webmanifest: 'application/json', woff: 'font/woff', png: 'image/png' };
/* reseau.ok = false simule une coupure avec Firebase */
export async function ouvrir({ data, sombre, l = 390, h = 844, reseau = { ok: true }, echelle = 1, ...plus } = {}) {
  const c = await navigateur.newContext({ viewport: { width: l, height: h }, deviceScaleFactor: echelle, hasTouch: true, isMobile: true, locale: 'fr-FR', timezoneId: 'Europe/Paris', colorScheme: sombre ? 'dark' : 'light', ...plus });
  await c.route('**/*', r => {
    const u = new URL(r.request().url()), cors = { 'Access-Control-Allow-Origin': '*' };
    if (u.hostname === 'frigo.test') { const f = u.pathname.slice(1) || 'index.html', p = join(racine, f); return existsSync(p) ? r.fulfill({ body: readFileSync(p), contentType: TYPES[f.split('.').pop()] || 'text/plain' }) : r.abort(); }
    if (u.pathname.includes('firebasejs') && reseau.ok) return r.fulfill({ body: u.pathname.endsWith('app.js') ? APP : FS, contentType: 'text/javascript', headers: cors });
    return r.abort();
  });
  const pg = await c.newPage(); pg.erreurs = []; pg.on('pageerror', e => pg.erreurs.push(String(e)));
  await pg.clock.setFixedTime(MAINTENANT);
  await pg.goto('http://frigo.test/');
  if (data) { await pg.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem(k, JSON.stringify(d[k])); }, data); await pg.reload(); }
  await pg.waitForTimeout(800);
  return pg;
}
