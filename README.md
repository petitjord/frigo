# Frigo — v2.3.0

_Developed by J.P_

Carnet de bord du foyer, en forme de porte de frigo : ardoise des menus, bloc courses, tâches, fiches mémo et fil partagé.
On écrit au feutre en bas (« lait, pain », « mardi soir curry », « Léa : pharmacie demain », « fait poubelles ») et l'appli range.

- Appli : https://petitjord.github.io/frigo/
- Synchro : Firebase (projet carnet-biberons), chemin `foyers/{code}`, règles dans `firestore-rules-ajout.txt` (inchangées depuis la 1.4.0).
- Installation iPhone : Safari → Partager → « Sur l'écran d'accueil ».
- Produit : `PRODUCT.md`. Design : `DESIGN.md`.
- Police : Caveat embarquée, licence OFL (`caveat-OFL.txt`) ; Manrope par Google Fonts.
- Avec Claude Code : règles dans `CLAUDE.md`, publication avec le skill `publier-frigo`.
- Tests : `npm install && npx playwright install chromium` une fois, puis `npm test`.
