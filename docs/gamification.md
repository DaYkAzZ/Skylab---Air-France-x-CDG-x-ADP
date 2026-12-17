---
title: Gamification
date: 2026-12-17
tags: [gamification, skylab]
---

# Gamification

Logique : `src/lib/store.js`.

- **Vies :** 3 avions par mission. 0 = mission échouée (rejouable).
- **Rattrapage :** une question ratée repasse en fin de file.
- **XP :** 10 / bonne réponse + 30 si aucune erreur + 5 × (combo max − 2).
- **Étoiles :** 3 = sans faute, 2 = précision ≥ 75 %, sinon 1.
- **Grades :** Passager (0) · Stagiaire piste (100) · Agent d'escale (250) · Élève pilote (450) · Copilote (700) · Commandant de bord (1000) · Instructeur (1400) · Légende du ciel (2000).
- **Badges :** Premier vol, Sans turbulence, Pilote automatique (combo 5), Phénix (finir après 2 crashs), Fluent in Aviation, Newton des airs, Long-courrier (3 jours).
- **Objectif quotidien :** 50 XP. **Série :** jours consécutifs avec au moins une mission.

Related: [Contenu pédagogique](contenu-pedagogique.md), [Architecture](architecture.md)
