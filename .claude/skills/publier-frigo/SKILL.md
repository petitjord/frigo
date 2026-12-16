---
name: publier-frigo
description: Publie une nouvelle version de Frigo. Change le numéro de version dans les 5 fichiers, lance les tests, fait les captures, pousse sur GitHub et vérifie la mise en ligne. À utiliser dès qu'une modification de Frigo est prête, ou quand l'utilisateur dit « publie », « mets en ligne » ou « nouvelle version ».
---

# Publier Frigo

L'utilisateur veut que ce soit poussé sans lui redemander.

1. **Choisir le numéro.** Correction : 2.2.0 → 2.2.1. Nouveauté visible : 2.2.0 → 2.3.0. Refonte : 3.0.0, seulement s'il l'a demandée.
2. **Écrire le journal** en haut de `CHANGELOG.md` : `## X.Y.Z — jour mois année`, puis quelques puces en français simple, du point de vue de celui qui utilise l'appli.
3. **Changer le numéro** dans les autres fichiers :
   `node .claude/skills/publier-frigo/scripts/version.mjs X.Y.Z`
4. **Tester** : `npm test`. Si Playwright manque : `npm install && npx playwright install chromium`. Si un test échoue, corriger l'appli, pas le test, sauf si le comportement voulu a changé. Si les tests du navigateur ne peuvent pas tourner, lancer au moins `npm run rapide` et le dire.
5. **Regarder** : `npm run captures`, puis ouvrir les images de `captures/` touchées par la modification, en clair et en sombre. Montrer les captures utiles à l'utilisateur.
6. **Pousser** sur `main` : `git add -A`, `git commit -m "X.Y.Z : résumé"`, `git push origin HEAD:main`.
7. **Vérifier la mise en ligne** : `gh run list -L 1` jusqu'à `completed success`, ou ouvrir https://petitjord.github.io/frigo/sw.js et y lire le nouveau numéro.
8. **Conclure** en deux ou trois phrases : ce qui change, ce qui n'a pas pu être vérifié (iPhone réel, vrai Firebase), et rappeler de fermer puis rouvrir l'appli.

En cas de problème en ligne : `git revert` du commit, puis pousser.
