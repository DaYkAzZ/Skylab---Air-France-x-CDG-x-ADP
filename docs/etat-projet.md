---
title: État du projet
date: 2026-12-17
tags: [etat, skylab]
---

# État du projet

> [!IMPORTANT]
> Mettre à jour cette note (et ajouter une entrée au [journal](journal/INDEX.md)) à chaque session qui modifie le projet.

**Version :** prototype v0.1 (premier jet) · **Dernière mise à jour :** 2026-12-17

## Ce qui fonctionne

- Landing page avec scène animée en fond, métiers visés, CTA « Rejoindre le programme » et « Essayer une mission ».
- Inscription en 3 étapes avec validation ([Inscription](inscription.md)).
- Hangar (dashboard) : parcours **Anglais** (5 missions) et **Physique du vol** (3 missions), chemin façon Duolingo, grades, XP, objectif quotidien, badges, statut de candidature.
- Missions : 48 questions (QCM, écoute TTS, phrase à reconstruire), 3 vies, file de rattrapage des erreurs, raccourci Entrée.
- Animations de quiz : voir [Scènes & animations](scenes-animations.md).
- Écran de résultat : étoiles, XP, précision, combo, promotion, badges.
- Responsive desktop + mobile (vérifié en 375×812).

## Limites connues

- **Aucun backend** : profil et progression en `localStorage` (clé `skylab.v1`). Les candidatures ne partent nulle part.
- Pas d'auth, pas d'espace coordinateur / admin, pas d'export des inscrits.
- La voix d'écoute dépend des voix installées sur l'appareil.
- Le mode démo (sans inscription) crédite quand même l'XP.
- Bundle JS ~1,3 Mo (Three.js) — voir [Scènes & animations](scenes-animations.md).

## Prochaines étapes

Voir [Roadmap](roadmap.md).

Related: [Architecture technique](architecture.md), [Roadmap](roadmap.md), [Journal](journal/INDEX.md)
