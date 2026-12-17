---
title: Scènes & animations
date: 2026-12-17
tags: [3d, animation, skylab]
---

# Scènes & animations

## v0.1 — scène 3D unique (avion)

Fichiers : `src/three/FlightScene.jsx` (machine à états), `Plane.jsx` (avion low-poly en primitives), `Particles.jsx` (particules instanciées), `World.jsx` (ciel shader, nuages, aéroport).

| Événement | Animation |
|---|---|
| `correct` | tonneau, boost de vitesse, étincelles aux saumons d'aile |
| `wrong` | moteur en feu → vrille → explosion (flash, débris, secousse caméra) → avion de remplacement |
| `fail` | crash final sans remplacement |
| `land` | traversée des nuages, piste qui monte, train sorti, toucher avec fumée des pneus |

Cadrage : la caméra vise à gauche de l'avion pour le placer à droite du panneau de question (desktop) ou au-dessus (mobile).

## Perfs (constat v0.1)

- Bundle ~1,3 Mo / 380 Ko gzip.
- ~100 groupes de nuages × 4–7 meshes = plusieurs centaines de draw calls ; bloom en post-process.
- Le rework (perfs + animations métiers) est décrit dans la [décision de rendu](decisions/2026-12-17-rendu-3d-vs-2d.md).

Related: [Architecture technique](architecture.md), [Décision rendu](decisions/2026-12-17-rendu-3d-vs-2d.md)
