---
title: 2026-12-18 — Hangar immersif
date: 2026-12-18
tags: [journal, ux, ui, 2-5d, skylab]
---

# 2026-12-18 — Hangar immersif (v0.7)

**Demande :** les informations du hangar étaient claires, mais on ne se sentait pas dans un hangar. Être immergé dans un hangar, avec des missions par métier, et une animation qui change à chaque métier sélectionné. Rester en 2.5D.

## Fait

- Nouvelle scène `src/scenes/hangar.js` : un hangar de 6 baies (charpente métallique, portes ouvertes sur l'aire de trafic au crépuscule, sol béton avec marquages, colonnes balisées, palans et servantes d'outils au premier plan).
- Chaque métier a **sa baie et sa boucle** : comptoir école, portique et rayons X, A350 et placeur, maquette de cabine, simulateur sur vérins, bureau d'entretien. Détail dans [Scènes & animations](../scenes-animations.md#hangar).
- Sélection d'un métier : **travelling caméra** avec parallaxe sur trois plans, la baie s'allume (cônes de lumière qui clignotent), sa boucle démarre ; l'ancienne s'arrête.
- `Dashboard.jsx` refait : scène en tête, onglets de baies numérotés 01 → 06 avec barre de progression (flèches gauche/droite au clavier), puis les missions en **ordres de mission** (READY, OPEN, DONE, LOCKED), groupés par niveau. Thème sombre « béton de hangar ».
- Téléphone : scène recadrée sur le centre de la baie, onglets défilants, débordement de la barre du haut corrigé.

## Vérifié

- `vite build` OK. Le 2026-12-18 : les 6 baies à 1440 px, les baies 01 et 02 à 375 px.
- Complété le 2026-12-19 : baies 03 à 06 à 375 px, navigation au clavier, lancement d'une mission depuis le hangar. Aucune erreur console.
- Non testé : `prefers-reduced-motion`.

## Reste à faire

- Téléphone : placeur hors cadre (baie 03), onglets qui ne suivent pas la baie active, noms de métier tronqués.
- Baie 06 : montant vitré devant « NOW HIRING ».
- Faire réagir le décor à la progression (ex. tampon ou objet ajouté dans la baie quand le niveau est terminé).
- Retour utilisateur sur le rythme des boucles et la lisibilité sur téléphone.

Related: [État du projet](../etat-projet.md), [Scènes & animations](../scenes-animations.md), [Journal](INDEX.md)
