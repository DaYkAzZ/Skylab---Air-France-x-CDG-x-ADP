---
title: État du projet
date: 2026-12-17
tags: [etat, skylab]
---

# État du projet

> [!IMPORTANT]
> Mettre à jour cette note (et ajouter une entrée au [journal](journal/INDEX.md)) à chaque session qui modifie le projet.

**Version :** prototype v0.3 · **Dernière mise à jour :** 2026-12-17

## Ce qui fonctionne

- **Direction artistique « Livrée & Signalétique »** appliquée partout ([Direction artistique](direction-artistique.md)) : tokens `src/theme/tokens.css`, thème papier (landing, inscription, hangar) et thème nuit (missions), pictogrammes Material Symbols au lieu des emojis, tableau des départs à volets, galons pour les grades, carte d'embarquement pour le résultat.
- Landing page avec scène animée en fond, bande partenaires, métiers visés, CTA « Rejoindre le programme » et « Essayer une mission ».
- Inscription en 3 étapes avec validation ([Inscription](inscription.md)).
- Hangar (dashboard) : parcours **Anglais** (5 missions) et **Physique du vol** (3 missions), missions affichées en tableau des départs, grades, XP, objectif quotidien, badges, statut de candidature.
- Missions : 48 questions (QCM, écoute TTS, phrase à reconstruire), 3 vies, file de rattrapage des erreurs, raccourci Entrée.
- **Scènes métiers 3D par question** (terminal, sûreté, piste, cabine, vol, forces) : voir [Scènes & animations](scenes-animations.md).
- 3D optimisée : chargement différé, instanciation, qualité adaptative, overlay `?perf`.
- Écran de résultat : étoiles, XP, précision, combo, promotion, badges.
- Responsive desktop + mobile (vérifié en 375×812).

## Limites connues

- **Aucun backend** : profil et progression en `localStorage` (clé `skylab.v1`). Les candidatures ne partent nulle part.
- Pas d'auth, pas d'espace coordinateur / admin, pas d'export des inscrits.
- La voix d'écoute dépend des voix installées sur l'appareil.
- Le mode démo (sans inscription) crédite quand même l'XP.
- **Logos partenaires** : emplacements prêts (`public/brand/air-france.svg|png`, `groupe-adp.svg|png`, `paris-aeroport.svg|png`). Tant qu'un fichier manque, le nom s'affiche en texte. **Intégrés :** `air-france.png` (bande partenaires + fuselage), `groupe-adp.png` (bande partenaires, affiché plus grand car vertical). **Manque :** Paris Aéroport. Le logo Air France apparaît aussi sur le fuselage de l'avion « partner ».
- **Livrée et crash** : l'avion du quiz (qui peut s'écraser) porte une livrée neutre SkyLab ; la livrée Air France (bandes de dérive + logo) est réservée au hero, à la piste et au terminal. À valider avec Air France (option a de la DA §8).

## Prochaines étapes

Voir [Roadmap](roadmap.md).

Related: [Architecture technique](architecture.md), [Roadmap](roadmap.md), [Journal](journal/INDEX.md)
