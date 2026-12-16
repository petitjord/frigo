# Design de Frigo

La porte de frigo d'un couple : émail bleu poudre, ardoise des menus, bloc courses aimanté, porte-bloc des tâches, fiches mémo. On écrit au feutre en bas, l'appli range.

- **Visuel préféré.** Une version verte et épurée (2.0.0) a été essayée, puis retirée parce qu'elle plaisait beaucoup moins.
- **Couleurs :** variables dans `:root` de `index.html`, version claire et sombre. Jaune et rose suivent les prénoms, bleu pour les deux. Texte à 4,5:1 de contraste au minimum.
- **Écriture :** Caveat (embarquée) pour ce qui est écrit sur le frigo ; Manrope pour les boutons et les feuilles.
- **Boutons :** 44 px de haut ; 40 px pour les lignes du bloc courses.
- **Mouvement :** 120 à 360 ms ; un mot posé vole 900 ms jusqu'à sa place, sans bloquer la saisie. « Réduire les animations » : fondus courts seulement.
- **La porte :** seul grand effet de l'appli. Poignée à gauche, charnière à droite, ressort maison (`pt.a` de 0 à 86°). L'intérieur ne montre que des informations déjà présentes sur la porte. Avec « Réduire les animations », elle s'ouvre sans pivoter lentement.
- **Récompenses :** rares et méritées (étoile du jour). Pas de confettis ni de son.
