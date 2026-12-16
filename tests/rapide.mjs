/* Contrôle rapide de Frigo, sans navigateur ni installation : node tests/rapide.mjs
   Lancé automatiquement après chaque modification (.claude/settings.json). */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

process.env.TZ = 'Europe/Paris';
const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => readFileSync(join(racine, f), 'utf8');
const erreurs = []; let total = 0;
const ok = (nom, vrai, detail = '') => { total++; if (!vrai) erreurs.push(nom + (detail !== '' ? ' → ' + detail : '')); };

/* 1. le même numéro de version partout */
const html = lire('index.html');
const version = html.match(/const VERSION='([^']+)'/)?.[1];
ok('version lisible dans index.html', /^\d+\.\d+\.\d+$/.test(version || ''), version);
const ailleurs = {
  'sw.js': lire('sw.js').match(/const C='frigo-([^']+)'/)?.[1],
  'manifest.webmanifest': JSON.parse(lire('manifest.webmanifest')).version,
  'README.md': lire('README.md').match(/^# Frigo — v(\S+)/m)?.[1],
  'CHANGELOG.md': lire('CHANGELOG.md').match(/^## (\d\S*)/m)?.[1],
};
for (const [f, v] of Object.entries(ailleurs)) ok(`version de ${f}`, v === version, `${v} au lieu de ${version}`);
ok('signature', html.includes('Developed by J.P'));

/* 2. le code se lit sans erreur */
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
for (const [f, s] of [['index.html', script], ['sw.js', lire('sw.js')]])
  try { new vm.Script(s, { filename: f }); ok(`syntaxe de ${f}`, true); } catch (e) { ok(`syntaxe de ${f}`, false, e.message + ' ' + String(e.stack).split('\n')[0]); }

/* 3. ce que l'appli comprend : on charge la logique seule, un mercredi matin */
if (!erreurs.length) {
  const fin = script.indexOf('/* ---------- le feutre ---------- */');
  ok('repère « le feutre » présent', fin > 0);
  const fixe = new Date(2026, 11, 16, 10).getTime();
  class Jour extends Date { constructor(...a) { a.length ? super(...a) : super(fixe); } static now() { return fixe; } }
  const faux = { Date: Jour, console, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, matchMedia: () => ({ matches: false }) };
  vm.createContext(faux);
  const regler = `items={t1:{k:'t',t:'Sortir les poubelles',qui:1,ech:'2026-12-16',rep:'s',ts:1},t2:{k:'t',t:'Arroser les plantes',qui:0,ech:'',ts:2}};config={noms:['Alex','Sam']};moi=0;`;
  vm.runInContext(script.slice(0, fin) + `${regler}globalThis.F0={plan,addM,prochaine,nextDow,rayon}}`, faux);
  const { plan, addM, prochaine, rayon } = faux.F0;
  const attendu = [
    ['couches', 'c', 'Couches'], ['pain et beurre', 'c', 'Pain|Beurre'], ['lait, œufs', 'c', 'Lait|Œufs'], ['on a plus de lait', 'c', 'Lait'],
    ['poulet', 'c', 'Poulet'], ['piles pour la télécommande', 'c', 'Piles pour la télécommande'],
    ['Sam : pharmacie demain', 't', 'Pharmacie|1|2026-12-17'], ['acheter pain demain', 't', 'Acheter pain|0|2026-12-17'], ['film ce soir', 't', 'Film|0|2026-12-16'],
    ['payer cantine avant vendredi', 't', null], ['aspirateur', 't', 'Aspirateur|0|'],
    ['raclette', 'r', '2026-12-16|m|Raclette'], ['mardi soir curry', 'r', '2026-12-22|s|Curry'], ['ce soir couscous', 'r', '2026-12-16|s|Couscous'],
    ['code wifi : 1234', 'n', null], ['idée cadeau : écharpe', 'n', null],
    ['gâteaux', 'c', 'Gâteaux'], ['eaux', 'c', 'Eaux'], ['curry', 'r', null], ['couscous', 'r', null], ['menthe', 'c', 'Menthe'],
    ['fait poubelles', 'd', 't1'], ['fait les vitres', 'd', 'null'], ['fait le ménage des chambres', 'd', 'null'], ['fait les plantes', 'd', 't2'],
  ];
  const dire = e => e.k === 'c' ? e.list.join('|') : e.k === 't' ? [e.t, e.qui, e.ech].join('|') : e.k === 'r' ? [e.d, e.sl, e.plat].join('|') : e.k === 'd' ? String(e.id) : e.ti;
  for (const [phrase, type, detail] of attendu) {
    const l = plan(phrase).list, e = l[0];
    ok(`« ${phrase} »`, l.length === 1 && e.k === type && (detail === null || dire(e) === detail), l.map(x => x.k + ':' + dire(x)).join(' + '));
  }
  const mele = plan('pain, lait, appeler maman').list.map(e => e.k).join('');
  ok('« pain, lait, appeler maman » sépare courses et tâche', mele === 'cct', mele);
  const puces = plan('Courses :\n- riz\n- sel').list;
  ok('liste à puces', puces.length === 2 && puces.every(e => e.k === 'c'));
  ok('texte long gardé en mémo', plan('x'.repeat(300)).list[0].tx?.length === 300);
  ok('31 janvier + 1 mois', addM('2027-01-31') === '2027-02-28', addM('2027-01-31'));
  ok('28 février + 1 mois', addM('2027-02-28') === '2027-03-31', addM('2027-02-28'));
  ok('15 janvier + 1 mois', addM('2027-01-15') === '2027-02-15', addM('2027-01-15'));
  ok('tâche hebdomadaire en retard', prochaine('2026-12-01', 's') === '2026-12-22', prochaine('2026-12-01', 's'));
  for (const [m, r] of [['Œuf', 'frais'], ['œufs', 'frais'], ['Eaux', 'boissons'], ['Gâteaux', 'epicerie'], ['Pépites de chocolat', 'epicerie'], ['Yaourts grecs', 'frais'], ['Mouchoirs', 'hygiene'], ['Sopalin', 'maison'], ['Lait de coco', 'epicerie'], ['Choux', 'fruits'], ['Trucs', 'autre']])
    ok(`rayon de « ${m} »`, rayon(m) === r, rayon(m));
  ok('rayons', rayon('lait') === 'frais' && rayon('lait de coco') === 'epicerie' && rayon('couches') === 'enfant');
}
if (erreurs.length) { console.error(`Frigo : ${erreurs.length} problème(s) sur ${total} contrôles\n- ` + erreurs.join('\n- ')); process.exit(1); }
console.log(`Frigo ${version} : ${total} contrôles rapides passés`);
