---
title: Architecture technique
date: 2026-12-17
tags: [technique, skylab]
---

# Architecture technique

## Stack

- **Vite 6** + **React 19** (JS, pas de TypeScript). Vite 8 abandonné : binding natif rolldown introuvable sous Node 22.11 (voir [décision stack](decisions/2026-12-17-stack.md)).
- **Three.js** via **@react-three/fiber** + **@react-three/postprocessing** (bloom, vignette) ; `@react-three/drei` pour `PerformanceMonitor`. Le moteur 3D est un chunk séparé chargé à la demande.
- Pas de router : navigation par état dans `App.jsx` (`landing | signup | dashboard | lesson`).
- Persistance : `localStorage` (`src/lib/store.js`).
- Audio : Web Audio synthétisé + `speechSynthesis` (en-GB) — aucun fichier média.

## Arborescence

```
src/
  App.jsx                 navigation + toasts
  main.jsx, styles.css    entrée + tout le CSS (variables, animations, responsive)
  data/lessons.js         TOUT le contenu pédagogique
  lib/store.js            progression, grades, badges, destinations
  lib/audio.js            sfx + speak()
  three/SceneHost.jsx     hôte 3D unique (lazy), qualité, ?perf
  three/scenes/           Flight, Terminal (+sûreté), Ramp, Cabin
  three/common/           director (états + caméra), Person, Instances
  three/                  Plane, Particles, World, quality
  components/             Landing, Signup, Dashboard, Lesson, Question, Result
docs/                     ce vault
.claude/launch.json       config de preview (npm run dev, port 5173)
```

## Flux d'une mission

`Dashboard` → `App.start(unitId)` → `Lesson` (clé `runKey` pour rejouer) → à chaque réponse `Lesson` émet un **événement** `{type, scene, id}` vers la scène de la question (`correct | wrong | fail | land`) → la scène joue l'animation → fin : `store.completeUnit()` calcule étoiles, XP, badges, promotion → `Result`.

## Commandes

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

Related: [Scènes & animations](scenes-animations.md), [Gamification](gamification.md), [Décisions](decisions/INDEX.md)
