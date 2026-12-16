/* Captures des écrans principaux, thème clair et sombre, dans captures/ : npm run captures */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { donnees, navigateur, ouvrir, racine } from './outils.mjs';
const d = join(racine, 'captures'); mkdirSync(d, { recursive: true });
for (const sombre of [false, true]) {
  const pg = await ouvrir({ data: donnees(), sombre, echelle: 2 }), n = sombre ? 'sombre' : 'clair';
  const photo = x => pg.screenshot({ path: join(d, `${n}-${x}.png`) });
  const echap = async () => { await pg.keyboard.press('Escape'); await pg.waitForTimeout(350); };
  await photo('1-porte'); await pg.screenshot({ path: join(d, `${n}-2-porte-entiere.png`), fullPage: true });
  await pg.click('#poignee'); await pg.waitForTimeout(1500); await photo('3-interieur'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(1500);
  await pg.fill('#q', 'mardi soir couscous'); await pg.waitForTimeout(200); await photo('4-saisie'); await pg.fill('#q', '');
  await pg.click('[data-act=store]'); await pg.waitForTimeout(450); await photo('5-magasin'); await echap();
  await pg.click('[data-act=task] >> nth=1'); await pg.waitForTimeout(450); await photo('6-tache'); await echap();
  await pg.click('.filbtn'); await pg.waitForTimeout(450); await photo('7-fil');
}
await navigateur.close(); console.log('Captures dans captures/');
