/* Essai complet de Frigo dans un navigateur (environ une minute) : npm run navigateur */
import { donnees, jour, navigateur, ouvrir } from './outils.mjs';
let bon = 0; const rates = [];
const ok = (nom, vrai, detail) => { if (vrai) bon++; else { rates.push(nom); console.log('ÉCHEC', nom, detail === undefined ? '' : JSON.stringify(detail)); } };
const att = (pg, ms) => pg.waitForTimeout(ms);
const lire = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('frigo.cache') || '{}'));
const ecrire = async (pg, t, ms = 150) => { await pg.fill('#q', t); await pg.press('#q', 'Enter'); await pg.evaluate(() => document.activeElement.blur()); await att(pg, ms); };
const annuler = async pg => { await pg.click('#tu'); await att(pg, 150); };
const val = (o, f) => Object.values(o).filter(f);
const J = jour(0);

/* hors ligne */
{ const reseau = { ok: false }, pg = await ouvrir({ data: donnees(), reseau });
  ok('hors ligne affiché', (await pg.innerText('#led')).includes('Hors ligne'));
  await ecrire(pg, 'chocolat'); await pg.click('.it[data-id=c2]'); await att(pg, 500);
  ok('ajouts en attente', await pg.evaluate(() => Object.keys(JSON.parse(localStorage['frigo.out'])).length) === 3);
  reseau.ok = true; await pg.reload(); await att(pg, 1200);
  const s = await pg.evaluate(() => JSON.parse(localStorage.__srv));
  ok('ajouts hors ligne envoyés', val(s, v => v.t === 'Chocolat').length === 1 && s.c2.pris); ok('plus rien en attente', await pg.evaluate(() => localStorage['frigo.out']) === '{}');
  ok('à jour', (await pg.innerText('#led')).includes('À jour')); ok('aucune erreur (hors ligne)', !pg.erreurs.length, pg.erreurs); await pg.context().close(); }

/* rejoindre un frigo */
for (const garder of [true, false]) { const pg = await ouvrir({ data: donnees(false) }), n = Object.keys(await lire(pg)).length;
  await pg.evaluate(() => localStorage.__srv = JSON.stringify({ z1: { k: 'c', t: 'Sel', ry: 'epicerie', pris: false, ts: 1 } }));
  await pg.goto('about:blank'); await pg.goto('http://frigo.test/#c=AUTREcodeAUTREcode12'); await att(pg, 500);
  ok('rejoindre demande avant', (await pg.innerText('#sb')).includes('contient déjà')); await pg.click(`[data-act=${garder ? 'jgarder' : 'jvider'}]`); await att(pg, 900);
  const I = await lire(pg); ok(`rejoindre, garder=${garder}`, 'z1' in I && ('c0' in I) === garder); ok('copie de sécurité', await pg.evaluate(() => Object.keys(JSON.parse(localStorage['frigo.avant']).items).length) === n); await pg.context().close(); }

/* écrire, annuler, ranger */
{ const pg = await ouvrir({ data: donnees() });
  await ecrire(pg, 'fait les vitres'); let I = await lire(pg); ok('« fait les vitres » laisse les poubelles', I.t1.ech === J && val(I, v => v.t === 'Vitres' && v.fait).length === 1);
  await annuler(pg); ok('annuler une saisie', !val(await lire(pg), v => v.t === 'Vitres').length);
  await ecrire(pg, 'fait poubelles'); ok('« fait poubelles » reporte la tâche', (await lire(pg)).t1.ech === jour(7)); await annuler(pg); ok('annuler une tâche récurrente', (await lire(pg)).t1.ech === J);
  const n0 = Object.keys(await lire(pg)).length; await ecrire(pg, 'ce soir couscous'); ok('menu remplacé signalé', (await pg.innerText('#tm')).includes('à la place de Raclette'));
  await annuler(pg); I = await lire(pg); ok('menu et message rétablis', I[`r_${J}_s`].plat === 'Raclette' && Object.keys(I).length === n0);
  await pg.fill('#q', 'taille fiston'); await pg.click('#guess [data-v=c]'); await pg.press('#q', 'End'); await pg.keyboard.type(' 86'); await att(pg, 80); ok('catégorie choisie gardée', await pg.innerText('#guess [aria-pressed=true]') === 'Courses');
  await pg.fill('#q', ''); await pg.evaluate(() => document.activeElement.blur());
  await pg.click('[data-act=nnew]'); await att(pg, 400); await pg.fill('[name=tx]', 'long texte'); await pg.mouse.click(190, 20); await att(pg, 400); ok('brouillon enregistré en fermant', val(await lire(pg), v => v.tx === 'long texte').length === 1);
  await pg.click('[data-act=note] >> nth=0'); await att(pg, 300); ok('focus dans la feuille', await pg.evaluate(() => !!document.activeElement.closest('#dlg'))); await pg.keyboard.press('Escape'); await att(pg, 350); ok('focus rendu', await pg.evaluate(() => document.activeElement.dataset.act) === 'note');
  await pg.focus('.it[data-id=c5]'); await pg.keyboard.press('Enter'); await att(pg, 500); ok('focus gardé après coche', await pg.evaluate(() => document.activeElement.dataset.id) === 'c5');
  const nc = async () => val(await lire(pg), v => v.k === 'c').length, m = await nc(); await pg.click('[data-act=store]'); await att(pg, 400); await pg.click('.srow[data-id=c3]'); await att(pg, 500); ok('cocher en magasin', (await lire(pg)).c3.pris && await pg.getAttribute('.srow[data-id=c3]', 'aria-pressed') === 'true');
  await pg.click('[data-act=sdone]'); await att(pg, 400); ok('courses terminées', await nc() === m - 4); await annuler(pg); ok('courses terminées annulables', await nc() === m);
  await pg.click('.tck[data-id=t0]'); await att(pg, 900); ok('tâche cochée', (await lire(pg)).t0.fait); await pg.click('[data-act=tv][data-v=faits]'); await pg.click('.tck[data-id=t0]'); await att(pg, 150); ok('tâche remise à faire', !(await lire(pg)).t0.fait); await pg.click('[data-act=tv][data-v=jour]');
  await pg.click('[data-act=tnew]'); await pg.fill('[name=t]', 'Vider la cave'); await pg.click('[data-seg=qui][data-v=nous]'); await pg.click('#sb .pri'); await att(pg, 350); ok('tâche par formulaire', val(await lire(pg), v => v.t === 'Vider la cave' && v.qui === 'nous').length === 1);
  await pg.click('[data-act=wkc]'); await att(pg, 100); ok('ingrédients vers les courses', val(await lire(pg), v => v.k === 'c' && v.t === 'Crème').length === 1);
  await pg.click('.filbtn'); await att(pg, 300); await pg.click('[data-act=msg] >> nth=1'); await att(pg, 250); await pg.click('[data-act=refile][data-v=n]'); await att(pg, 300); I = await lire(pg); ok('ranger autrement', !('t3' in I) && val(I, v => v.ti?.startsWith('Rdv')).length === 1);
  ok('aucune erreur (usage)', !pg.erreurs.length, pg.erreurs); await pg.context().close(); }

/* étoile du jour, date au réveil, premier lancement */
{ const pg = await ouvrir({ data: donnees() }); for (const t of ['t0', 't1', 't2']) { await pg.click(`.tck[data-id=${t}]`); await att(pg, 950); } ok('étoile quand tout est fait', await pg.isVisible('.etoile'));
  await pg.clock.setFixedTime(new Date(2026, 11, 17, 8)); await pg.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); ok('date à jour le lendemain', (await pg.textContent('#letters .vh')).includes('17')); await pg.context().close();
  const p2 = await ouvrir(); ok('premier lancement', await p2.isVisible('[name=a]')); await p2.fill('[name=a]', 'Alex'); await p2.fill('[name=b]', 'Sam'); await p2.click('#sb .pri'); await att(p2, 400); ok('prénoms', await p2.innerText('#me') === 'A'); await p2.context().close(); }

/* la porte */
const porte = pg => pg.evaluate(() => [document.querySelector('#int').hidden, document.body.classList.contains('ouverte')].join());
{ const d = donnees(); delete d['frigo.porte']; const pg = await ouvrir({ data: d }); let vue = false; for (let i = 0; i < 14; i++) { await att(pg, 80); vue ||= !(await pg.evaluate(() => document.querySelector('#int').hidden)); } await att(pg, 1200); ok('invitation : s\'entrouvre puis se referme', vue && await porte(pg) === 'true,false', [vue, await porte(pg)]);
  const tirer = async (x, pause = 0) => { await pg.mouse.move(24, 250); await pg.mouse.down(); await pg.mouse.move(x, 250, { steps: 6 }); await att(pg, pause); await pg.mouse.up(); await att(pg, 1500); };
  await tirer(60, 130); ok('petit tirage : se referme', await porte(pg) === 'true,false'); await tirer(260); ok('tirer ouvre', await porte(pg) === 'false,true');
  await ecrire(pg, 'chocolat', 900); ok('écrire porte ouverte', (await pg.innerText('#int')).includes('Chocolat')); await pg.mouse.click(372, 400); await att(pg, 1500); ok('toucher la tranche referme', await porte(pg) === 'true,false');
  await pg.focus('#poignee'); await pg.keyboard.press('Enter'); await att(pg, 1400); ok('clavier ouvre', await porte(pg) === 'false,true'); await pg.click('.filbtn'); await att(pg, 300); ok('le fil referme la porte', await porte(pg) === 'true,false'); ok('aucune erreur (porte)', !pg.erreurs.length, pg.erreurs); await pg.context().close();
  const p2 = await ouvrir({ data: donnees(), reducedMotion: 'reduce' }); await p2.click('#poignee'); await att(p2, 200); ok('mouvement réduit : ouverture directe', (await p2.evaluate(() => document.querySelector('#door').style.transform)).includes('86deg')); await p2.context().close(); }

/* lisibilité, débordements et taille des boutons */
const CONTRASTE = () => {
  const L = c => { c = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, P = s => (s.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number), faibles = new Set(), ouverte = document.body.classList.contains('ouverte');
  const fond = e => { const st = []; while (e) { const s = getComputedStyle(e), g = s.backgroundImage.includes('gradient') && !e.matches('.t span,.it .tx span') ? P(s.backgroundImage.match(/rgba?\([^)]+\)/)?.[0] || '') : null, c = P(s.backgroundColor); if (g && (g[3] ?? 1) === 1) { st.push(e.matches('.door') ? P(matchMedia('(prefers-color-scheme:dark)').matches ? '42 58 70' : '207 224 234') : g); break; } if (c.length < 4 || c[3] > 0) { st.push(c); if ((c[3] ?? 1) === 1) break; } e = e.parentElement; } let r = st.pop().slice(0, 3); while (st.length) { const c = st.pop(); r = r.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); } return r; };
  document.querySelectorAll('body *').forEach(e => { if (ouverte !== !!e.closest('#int') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || e.closest('.letters,.me,.vh,script,[hidden]') || !e.getClientRects().length) return; const a = L(P(getComputedStyle(e).color)), b = L(fond(e)), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (r < 4.5) faibles.add(`${e.className} « ${e.textContent.slice(0, 18)} » ${r.toFixed(2)}`); });
  return [...faibles]; };
for (const sombre of [false, true]) for (const l of [320, 390]) { const pg = await ouvrir({ data: donnees(), sombre, l, h: 700 });
  for (const [v, sel] of [['porte'], ['magasin', '[data-act=store]'], ['fil', '.filbtn'], ['toutes les tâches', '[data-act=tall]'], ['tâche', '[data-act=task] >> nth=0'], ['réglages', '#me'], ['intérieur', '#poignee']]) {
    if (sel) await pg.click(sel); await att(pg, v === 'intérieur' ? 1600 : 450); const ou = `${v}, ${l} px, ${sombre ? 'sombre' : 'clair'}`;
    const c = await pg.evaluate(CONTRASTE); ok('contraste : ' + ou, !c.length, c);
    const d = await pg.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('button:not(.filbtn):not(.handle),.letters,h2,.ttabs')].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map(e => e.className + ' ' + e.textContent.slice(0, 20))]); ok('débordement : ' + ou, d[0] <= 0 && d.length === 1, d);
    const b = await pg.evaluate(() => [...document.querySelectorAll('button:not(.handle)')].filter(e => e.offsetWidth && (e.offsetHeight < 39.5 || e.offsetWidth < 39.5)).map(e => `${e.className} ${e.textContent.slice(0, 15)} ${e.offsetWidth}x${e.offsetHeight}`)); ok('boutons : ' + ou, !b.length, b);
    if (v === 'fil') await pg.click('.filbtn'); else if (sel) { await pg.keyboard.press('Escape'); await att(pg, 350); } }
  await pg.context().close(); }

await navigateur.close(); console.log(`${bon} vérifications passées, ${rates.length} échec(s)`); process.exit(rates.length ? 1 : 0);
