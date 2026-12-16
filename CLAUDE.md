# Frigo

Carnet de bord d'un couple sur iPhone, en forme de porte de frigo. En ligne : https://petitjord.github.io/frigo/
Le produit est décrit dans `PRODUCT.md`, le design dans `DESIGN.md`. Répondre en français simple.

## Règles
- **Garder le visuel actuel** : porte bleue, ardoise, bloc courses, porte-bloc, écriture à la main. La refonte verte (2.0.0) et la porte qui s'ouvre (2.2.0) ont déplu. Proposer avant tout changement visible important.
- **Pousser sur GitHub sans demander**, avec le skill `publier-frigo`.
- **Montrer une capture** à chaque modification de l'interface.
- **Signature** discrète « Developed by J.P » avec le numéro de version.
- Rien de ce qui est écrit ne se perd, et toute action se défait.

## Code
- Tout est dans `index.html` (style, page, script). Pas de compilation, pas de dépendance dans l'appli. `package.json` ne sert qu'aux tests.
- Ordre du script : outils et dates → rayons → état et synchro Firebase → affichage → lecture des phrases (`guess`, `plan`) → saisie et actions → aimant de saison → départ.
- Modifier les données avec `put(id, objet)` et `del(id)` seulement : ils gèrent l'écran, le stockage et l'envoi. Entourer de `suivre()` ou `agir()` pour proposer « Annuler ».
- `esc()` sur tout texte saisi avant de l'afficher.
- Format des données : `foyers/{code}/items`, avec `k` = `c` course, `t` tâche, `r` repas, `n` mémo, `m` message. Ne pas ajouter de champ sans mettre à jour `firestore-rules-ajout.txt` : Firebase refuserait l'écriture. L'utilisateur doit alors publier les règles lui-même.
- Ne jamais écrire dans le vrai Firebase pour un essai : des personnes s'en servent.
- `sw.js` garde l'appli pour le hors ligne. Tout nouveau fichier de l'appli s'ajoute à `SHELL`.

## Tests
- `npm run rapide` : une seconde, sans installation. Lancé tout seul après chaque modification de l'appli.
- `npm run navigateur` : environ une minute, dans Chromium, avec un faux Firebase.
- `npm run captures` : images dans `captures/` (non envoyées sur GitHub).
- Première fois : `npm install && npx playwright install chromium`.
- Chaque bug corrigé ajoute une phrase ou un cas dans `tests/`.
- Les tests ne couvrent ni Safari sur iPhone, ni le vrai Firebase : le dire.
