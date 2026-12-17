---
title: 2026-12-17 — Logos & outil de retour
date: 2026-12-17
tags: [journal, logos, feedback]
---

# 2026-12-17 — Logos & outil de retour

**Fait :**

- Logos fournis par l'équipe, déposés dans `public/brand/` : Air France (bande + fuselage de l'avion « partner »), Groupe ADP et Paris Aéroport (bande, hauteur ×2,8 car verticaux). Fond blanc du logo Paris Aéroport rendu transparent.
- Outil de retour `src/components/Feedback.jsx`, monté dans `App.jsx` : onglet « Retour » en haut à droite → sélection d'un élément (cadre jaune, clics de l'app bloqués, Échap annule) → panneau de saisie → « Copier » (Ctrl+Entrée) met le retour formaté dans le presse-papier.
- Vérifié dans le navigateur : les trois logos s'affichent ; le texte copié a été relu dans le presse-papier Windows.

**Usage :** coller le texte copié dans une session Claude ; le chemin CSS et le contenu permettent de retrouver l'élément dans le code.

Related: [État du projet](../etat-projet.md), [Direction artistique](../direction-artistique.md)
