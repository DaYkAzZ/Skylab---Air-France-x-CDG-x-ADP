---
title: Contenu pédagogique
date: 2026-12-17
tags: [contenu, skylab]
---

# Contenu pédagogique

Source unique : `src/data/lessons.js` (`TRACKS` → `units` → `questions`). Une *unit* = une mission de 6 questions = un vol CDG → destination.

## Parcours

| Parcours | Missions (id) |
|---|---|
| Anglais aéroportuaire | `en-checkin` Check-in & terminal · `en-nato` Alphabet OTAN & chiffres · `en-ramp` Piste & sûreté · `en-atc` Phraséologie ATC · `en-cabin` Cabine & annonces |

> [!NOTE]
> Pas de parcours de physique : le parcours « Physique du vol » des v0.1–v0.3 venait d'un malentendu (« cours en physique » = cours en présentiel à CDG). Il a été retiré le 2026-12-17.

## Types de questions

- `mcq` : `{ prompt, choices[], answer, explain }`
- `listen` : `{ say, prompt, choices[], answer, explain }` — `say` est lu en anglais (TTS, bouton ralenti)
- `order` : `{ prompt, words[], answer[] }` — `words` peut contenir des mots pièges

## Ajouter une mission

1. Ajouter un objet unit dans le bon track (`id` unique, `title`, `icon`, `desc`, `questions`).
2. Les missions se débloquent dans l'ordre du tableau ; la destination est attribuée par index (`DESTINATIONS` dans `store.js`).
3. Optionnel : lui associer une scène métier (voir [Scènes & animations](scenes-animations.md)).

> [!NOTE]
> Contenu rédigé comme premier jet : à faire valider par les formateurs des partenaires (phraséologie OACI notamment).

Related: [Gamification](gamification.md), [Vision](vision.md)
