---
title: Architecture technique
date: 2026-12-19
tags: [technique, skylab]
---

# Architecture technique

## Stack

- **Vite 6** + **React 19** (JS, pas de TypeScript). Vite 8 abandonné : binding natif rolldown introuvable sous Node 22.11 (voir [décision stack](decisions/2026-12-17-stack.md)).
- **Scènes 2.5D** en SVG animé par la Web Animations API, sans moteur ni dépendance (la 3D Three.js a été retirée en v0.5, voir [décision](decisions/2026-12-18-tout-en-2-5d.md)).
- Pas de router : navigation par état dans `App.jsx` (`landing | signup | dashboard | lesson`).
- Persistance : `localStorage` (`src/lib/store.js`).
- Audio : Web Audio synthétisé + `speechSynthesis` avec accents (en-GB, en-US, en-IN, en-AU) — aucun fichier média.

## Arborescence

```
src/
  App.jsx                 navigation + toasts
  main.jsx, styles.css    entrée + tout le CSS (variables, animations, responsive)
  data/lessons.js         agrège les parcours, niveaux, sceneFor(), trackForJobs()
  data/tracks/*.js        un fichier par parcours métier (missions et questions)
  lib/store.js            progression, grades, badges, déblocage par niveau
  lib/audio.js            sfx + speak(text, rate, accent)
  scenes/                 scènes 2.5D : checkin, security, ramp, cabin, flight
  scenes/people.js        personnages articulés (7 tenues métier, visages, marche)
  scenes/fx.js            particules, fumée, étincelles (SVG)
  scenes/index.js         registre SCENES + point d'action FOCUS de chaque scène
  scenes/hangar.js        hangar : 6 baies animées, parallaxe, buildHangar() → goTo() / destroy()
  scenes/cdg.js           décor Paris-CDG commun (hall 2E, signalétique)
  components/HangarScene.jsx  monte le hangar dans un <svg>, pilote la baie active
  components/Scene2D.jsx  monte une scène dans un <svg>, cadrage, événements
  components/             Landing, Signup, Dashboard, Lesson, Question, Result, Feedback
docs/                     ce vault
.claude/launch.json       config de preview (npm run dev, port 5173)
```

## Flux d'une mission

`Dashboard` (ou lien `/?unit=…`) → `App.start(unitId)` → `Lesson` (clé `runKey` pour rejouer) → à chaque réponse `Lesson` émet un **événement** `{type, scene, id}` vers la scène de la question (`correct | wrong | fail | land`) → la scène joue l'animation → fin : `store.completeUnit()` calcule étoiles, XP, badges, promotion → `Result`.

## Commandes

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

Related: [Scènes & animations](scenes-animations.md), [Gamification](gamification.md), [Décisions](decisions/INDEX.md)
