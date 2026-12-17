---
title: 2026-12-17 — Direction artistique
date: 2026-12-17
tags: [journal, da]
---

# 2026-12-17 — Direction artistique

**Demande :** une DA moins « IA générique », mélange Air France / Paris-CDG / Groupe ADP, logos des partenaires, logo Air France sur l'avion, animations adaptées à chaque question.

**Fait :**

- Agent Directeur Artistique : [Direction artistique](../direction-artistique.md) + `src/theme/tokens.css`.
- `styles.css` réécrit sur les tokens : aplats, rayons ≤ 8 px, Archivo / Hind / B612 Mono, plus de flou ni de lueurs.
- Composants `src/components/ui.jsx` : `Pictogram` (Material Symbols Sharp), `Flap` (volets du tableau des départs), `Stripes` (galons), `Partners` (bande logos).
- Emojis remplacés par des pictogrammes (parcours, missions, badges, vies, feedback) ; grades → galons.
- Hangar en tableau des départs, résultat en carte d'embarquement avec talon.
- Avion : livrée blanc satiné, ventre gris, dérive à bandes obliques, titre fuselage, immatriculation F-SKYL. Ciel « de Roissy », moins de nuages.
- Vérifié dans le navigateur : hangar mobile, landing desktop, mission check-in (question passeport → comptoir), bonne et mauvaise réponse.

**À suivre :** fichiers logos à déposer dans `public/brand/`, validation de la livrée par Air France.

Related: [Direction artistique](../direction-artistique.md), [Scènes & animations](../scenes-animations.md), [État du projet](../etat-projet.md)
