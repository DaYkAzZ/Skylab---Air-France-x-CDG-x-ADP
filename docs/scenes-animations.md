---
title: Scènes & animations
date: 2026-12-18
tags: [2-5d, animation, skylab]
---

# Scènes & animations

**Une scène métier par question**, rendue en **2.5D** (SVG + Web Animations API). La 3D a été retirée en v0.5 : [décision](decisions/2026-12-18-tout-en-2-5d.md).

## Architecture

- `src/components/Scene2D.jsx` : un `<svg>` 1600 × 900. Quand la scène change, il appelle `SCENES[scene](svg, ui, opts)` ; à chaque événement `{ type, id }` il joue `correct()`, `wrong()` (aussi pour `fail`) ou `finish()` (pour `land`).
- **Cadrage** : la `viewBox` est recalculée à chaque redimensionnement pour centrer le point d'action de la scène (`FOCUS` dans `src/scenes/index.js`). Sur téléphone, on ne garde que le bas de la scène (personnages) dans la bande au-dessus du panneau.
- `src/scenes/people.js` : personnages articulés (épaules, coudes, hanches, genoux, cou), visages (clignement, humeurs neutre / content / surpris / triste), tenues métier d'après les uniformes réels : passager, agent d'escale et PNC Air France (marine, foulard tricolore, option `skirt`), sûreté, piste et placeur (bandes réfléchissantes), pilote (veste à galons). Actions : marche, salut, hochement, « non » de la tête, joie, panique, poses.
- `src/scenes/cdg.js` : décor Paris-CDG commun : hall du 2E en perspective (`hall2E`), panneaux jaunes (`yellowSign`) et pastilles de porte (`gateSign`). Voir [Direction artistique](direction-artistique.md).
- `src/scenes/fx.js` : bouffées, gerbes balistiques (vêtements, débris, étincelles, étoiles).
- Règle technique : une transformation CSS animée écrase l'attribut `transform` SVG du même élément ; on place avec un `<g transform>` et on anime un enfant.

## Scènes

| Scène | Métier | Bonne réponse | Mauvaise réponse | Fin de mission |
|---|---|---|---|---|
| `terminal` | agent·e d'escale | passeport tendu, écran vert, carte d'embarquement remise, valise sur le tapis | valise éventrée, vêtements qui volent, gyrophare, file d'attente surprise | « BOARDING », le passager part, l'avion décolle |
| `security` | agent·e de sûreté | bac aux rayons X, « CLEAR », passage du portique au vert | bouteille repérée à l'écran, alarme, agent qui arrête le passager | passage du portique, salut de l'agent |
| `ramp` | piste, placeur, bagagiste | bagage qui monte en soute, bâtons croisés du placeur | chariot renversé ou cônes percutés | repoussage de l'avion, saluts |
| `cabin` | PNC | service d'une boisson, passagers contents | turbulences, masques à oxygène, coffre ouvert | atterrissage, applaudissements |
| `flight` | pilote / ATC | looping | fumée, piqué, explosion, avion de remplacement | atterrissage, fumée des pneus |

Mapping : `scene` du parcours (`src/data/tracks/*.js`), surchargé par question. Fonction `sceneFor(unit, q)`.

## Poids

App entière : 375 Ko de JS (120 Ko compressé). Les scènes 2.5D représentent environ 60 Ko.

Related: [Architecture technique](architecture.md), [Décision rendu](decisions/2026-12-18-tout-en-2-5d.md), [Contenu pédagogique](contenu-pedagogique.md)
