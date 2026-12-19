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

## Hangar

Écran d'accueil de l'apprenant (`src/components/Dashboard.jsx`), dessiné par `src/scenes/hangar.js` via `src/components/HangarScene.jsx`.

- **Une seule scène** de N baies de 1600 unités côte à côte. Changer de métier fait glisser la caméra (transition CSS de 1,5 s) ; trois plans en **parallaxe** : fond (portes ouvertes sur l'aire de trafic au crépuscule, ×0,55), milieu (sol, charpente, colonnes, ateliers, ×1), avant (palans, servantes d'outils, ×1,3).
- À l'arrivée, la baie **s'allume** (cônes de lumière qui clignotent puis se stabilisent, voile sombre retiré) et sa boucle démarre ; la baie quittée s'arrête et se remet à zéro. Une seule baie anime à la fois.
- Panneau suspendu par baie : numéro, métier, progression (une case jaune par mission terminée).

| Baie | Métier | Boucle |
|---|---|---|
| 01 `passenger` | escale | un passager (3 tenues en rotation) arrive avec sa valise, tend son passeport, la valise passe sur la balance, la carte d'embarquement sort, le passager repart |
| 02 `security` | sûreté | bacs en continu dans les rayons X, passage du portique (rouge puis vert), « CLEAR » à l'écran, geste de l'agent |
| 03 `ramp` | piste | A350 au hangar (flamme REMOVE BEFORE FLIGHT), signaux du placeur (avancez, ralentissez, stop), train de chariots qui traverse |
| 04 `cabin` | PNC | maquette de cabine : démonstration de sécurité (issues, masque, ceinture), consigne lumineuse |
| 05 `flightdeck` | pilote / ATC | simulateur sur vérins (hexapode recalculé à chaque image), horizon qui bouge dans le pare-brise, pilote et instructeur |
| 06 `career` | recrutement | candidat qui entre dans le bureau vitré, poignée de main, tampon « HIRED » |

- Technique : `runner(cycle, reset)` enchaîne les étapes ; chaque étape passe par `step()`, qui interrompt la boucle dès qu'on quitte la baie. `placeQ()` évite les `AbortError` des animations interrompues.
- Téléphone : `viewBox` recadrée sur le centre de la baie (`200 300 1200 600`), onglets de baies défilants.
- `prefers-reduced-motion` : pas de travelling ni de boucle, la baie s'allume directement.

## Poids

App entière en v0.7 : 418 Ko de JS (133 Ko compressé), contre 375 Ko (120 Ko compressé) en v0.5.

Related: [Architecture technique](architecture.md), [Décision rendu](decisions/2026-12-18-tout-en-2-5d.md), [Contenu pédagogique](contenu-pedagogique.md)
