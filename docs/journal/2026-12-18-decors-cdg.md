---
title: Décors Paris-CDG et tenues
date: 2026-12-18
tags: [journal]
---

# 2026-12-18 — Décors Paris-CDG et tenues

Demande : reprendre le style de l'aéroport Charles-de-Gaulle d'après des photos en ligne, pour que l'intérieur soit reconnaissable ; pareil pour les avions et les tenues.

## Fait

- Références étudiées dans le navigateur (Wikimedia Commons : halls et portes du 2E, signalétique, A350 Air France ; articles sur l'uniforme Lacroix). Aucune photo téléchargée ni intégrée : tout est redessiné.
- `src/scenes/cdg.js` : hall du 2E en perspective centrale (arcs, lattes bois, spots, pignon vitré, sol pierre, moquette rouge en option), panneau jaune suspendu, pastille noire de porte.
- Comptoir : hall 2E, panneau jaune et tableau des départs suspendus, petit A350 visible à travers le pignon vitré.
- Sûreté : hall 2E, panneau « Contrôle sûreté » suspendu, affiche liquides sur pied.
- Piste : façade vitrée et coque du 2E, tour de contrôle.
- A350 (livrée partenaire) : masque noir du cockpit, winglet.
- Tenues (`people.js`) : escale et PNC en veste marine croisée, chemise blanche, foulard tricolore ; PNC avec ceinture rouge et jupe (`skirt`) ; pilote en veste marine à 4 galons aux manches ; sûreté sans casquette, chemise bleu clair ; piste et placeur avec bandes réfléchissantes.
- Note [Direction artistique](../direction-artistique.md) : section « Décors et tenues d'après Paris-CDG » avec les références et l'avertissement droits / validation partenaires.

## Vérifié

- Build OK.
- Navigateur en 1600 × 900 : scènes comptoir, sûreté, cabine et piste affichées, aucune erreur console liée.

## À faire

- Faire valider décors et tenues par Groupe ADP et Air France.
- Possible suite : intérieur de cabine A350 Air France, comptoirs aux couleurs réelles, terminal 2F / 1 pour varier.
