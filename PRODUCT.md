# Frigo

<!-- impeccable:product-schema 1 -->

## Platform
web

## Users
Un couple, chacun sur son iPhone (appli installée sur l'écran d'accueil). Debout dans la cuisine, au supermarché avec un réseau faible, ou le soir sur le canapé. Une main, quelques secondes.

## Product Purpose
Le carnet de bord du foyer : ce qui manque, ce qu'il faut faire, ce qu'on mange, ce qu'on veut garder. On écrit une phrase, l'appli la range au bon endroit, l'autre la voit.

## Positioning
Une seule ligne pour tout écrire. Pas de formulaire, pas de choix de liste avant d'écrire.

## Operating Context
- Saisie libre : courses, tâche, menu, mémo, « fait … » ; listes à puces ; catégorie modifiable avant envoi.
- Menus : midi et soir, sept jours, ingrédients envoyés aux courses.
- Courses : par rayon en mode magasin, article urgent, articles barrés.
- Tâches : pour l'un, l'autre ou les deux ; date ; répétition chaque semaine ou chaque mois.
- Fil : tout ce qui a été écrit, avec l'endroit où c'est rangé.

## Capabilities and Constraints
- Un seul fichier HTML, sans outil de compilation, hébergé sur GitHub Pages.
- Synchronisation Firestore par code secret ; doit rester utilisable hors ligne sans rien perdre.
- Le format des données existantes (`foyers/{code}/items`) ne change pas.

## Brand Commitments
- Nom : Frigo. Le visuel d'origine (porte bleue, ardoise, bloc, porte-bloc, écriture à la main) est préféré à la refonte verte de la 2.0.0, abandonnée.
- Signature discrète « Developed by J.P » avec le numéro de version.
- Ne doit pas ressembler aux autres applis de l'auteur.

## Product Principles
- Rien de ce qui est écrit ne se perd.
- Toute action se défait.
- Le plus utile maintenant passe avant le reste.

## Accessibility & Inclusion
WCAG AA, cibles de 44 px, VoiceOver, réduction des animations, thème clair et sombre.
