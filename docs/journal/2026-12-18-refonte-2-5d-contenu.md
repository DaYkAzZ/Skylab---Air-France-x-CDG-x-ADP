---
title: Refonte 2.5D et contenu centré apprenant
date: 2026-12-18
tags: [journal]
---

# 2026-12-18 — Refonte 2.5D et contenu centré apprenant

Demande : se mettre à la place d'un étudiant qui vise un métier de l'aérien, retirer la 3D (tout en 2.5D), créer d'autres missions, plus d'anglais, plusieurs niveaux, moins de français.

## Fait

- Note [Parcours apprenant](../parcours-apprenant.md) : personas, besoins réels (dialoguer, comprendre les accents, registre professionnel, situations difficiles, recrutement), principes de contenu.
- Contenu réécrit : 6 parcours métier, niveaux A2 / B1 / B2 / OACI 4, 19 missions, 134 questions en anglais, indice FR à la demande.
- Nouveaux exercices `dialogue` et `fill`, accents en synthèse vocale, réponses mélangées.
- Personnages 2.5D articulés (7 tenues), scènes Comptoir et Vol refaites, nouvelles scènes Sûreté, Piste et Cabine.
- Scènes 2.5D branchées dans l'app (`Scene2D`), landing comprise ; cadrage par point d'action, version téléphone.
- 3D retirée : `src/three/`, POC et page de comparaison supprimés, dépendances Three.js désinstallées ([décision](../decisions/2026-12-18-tout-en-2-5d.md)).
- Hangar par métier et par niveau ; interface des missions en anglais.

## Vérifié

- Build OK : 375 Ko de JS (120 Ko compressé).
- Données : toutes les réponses dans les bornes, tous les mots des phrases à reconstruire présents.
- Navigateur : mission complète jouée (erreur volontaire, vie perdue, question rejouée, carte de résultat 2 étoiles), hangar, scènes comptoir, sûreté, piste, cabine, vol en 1280 × 800 et en 375 × 812.

## Passation

- Commit `152e371` poussé sur `origin/main`.
- Vault mis à jour pour la prochaine session : section « Reprendre le travail » dans [État du projet](../etat-projet.md), [Roadmap](../roadmap.md) repriorisée selon l'approche utilisateur, mentions 3D marquées comme historiques (DA, décision stack), [Workflow git](../workflow-git.md) précisé.

Related: [État du projet](../etat-projet.md), [Contenu pédagogique](../contenu-pedagogique.md)
