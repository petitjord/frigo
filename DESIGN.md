# Design de Frigo

Une porte de frigo en émail vert, des feuilles blanches tenues par des aimants. Les contrôles restent ceux d'une appli classique ; le frigo apporte la couleur, la matière et un geste.

## Principes
- Trois façades séparées par un joint sombre : en-tête, porte, tiroir (saisie et rubriques).
- La forme et la couleur de l'aimant disent le type : rond corail = courses, carré jaune = à faire, demi-lune bleue = menus, losange rose = mémos.
- Geste signature : ce qu'on écrit quitte la ligne, va à sa place, et l'aimant se pose.
- Pas d'écriture manuscrite, pas de feuille de travers, pas de petit titre au-dessus d'un titre.

## Couleurs
Variables dans `:root` de `index.html`, version claire et sombre.
- Porte `--door`, `--door-hi`, `--door-lo` ; joint `--seam` ; texte sur la porte `--on`, `--on2`.
- Feuille `--note` ; texte `--ink`, `--ink2` ; fond de bouton `--fill`.
- Aimants `--mc`, `--mt`, `--mr`, `--mn` ; fonds teintés `--tc`, `--tt`, `--tr`, `--tn` et leurs textes.
- Tout texte garde un contraste d'au moins 4,5:1.

## Typographie
- Bricolage Grotesque (embarquée) : titres, plat du jour, saisie. Police du système : le reste.
- Taille minimale 14 px pour lire ; 11 à 13 px réservés aux compteurs, rubriques, heures et à la signature.

## Formes et mouvement
- Feuilles 14 px d'arrondi, boutons 14 à 16 px, cibles de 44 px minimum.
- 150 à 340 ms, courbe `cubic-bezier(.16,1,.3,1)` ; vol d’un mot 900 ms, sans bloquer la saisie.
- « Réduire les animations » : fondus courts, aucun déplacement.
