---
title: État du projet
date: 2026-12-18
tags: [etat, skylab]
---

# État du projet

> [!IMPORTANT]
> Mettre à jour cette note (et ajouter une entrée au [journal](journal/INDEX.md)) à chaque session qui modifie le projet.

**Version :** prototype v0.5 · **Dernière mise à jour :** 2026-12-18

## Ce qui fonctionne

- **Rendu 100 % 2.5D** (SVG + Web Animations API) : la 3D (Three.js) a été retirée le 2026-12-18 ([décision](decisions/2026-12-18-tout-en-2-5d.md)). App entière : 375 Ko de JS (120 Ko compressé), contre plus de 1,4 Mo avant.
- **Contenu refondu à partir des besoins des étudiants** ([Parcours apprenant](parcours-apprenant.md)) : 6 parcours (agent·e d'escale, sûreté, piste, PNC, pilote/ATC, recrutement), niveaux A2 / B1 / B2 / niveau 4 OACI, **19 missions, 134 questions**, entièrement en anglais. Le français n'apparaît que via le bouton « Aide FR » de chaque question.
- Exercices : dialogue (on entend un passager, un collègue ou un recruteur et on choisit sa réplique), écoute avec **accents** (britannique, américain, indien, australien) et version ralentie, phrase à compléter, phrase à reconstruire, QCM. Les réponses sont mélangées à l'affichage.
- **Direction artistique « Livrée & Signalétique »** ([Direction artistique](direction-artistique.md)).
- Landing avec avion 2.5D en livrée Air France, bande partenaires, métiers visés, CTA.
- Inscription en 3 étapes ([Inscription](inscription.md)). Le hangar s'ouvre sur le parcours du métier choisi.
- Hangar : onglet par métier, tableau des départs groupé par niveau (première mission de chaque niveau ouverte), carte « Cours à Paris-CDG », grades, XP, objectif quotidien, badges.
- Missions : scène métier 2.5D animée par question ([Scènes & animations](scenes-animations.md)), 3 vies, erreurs rejouées en fin de mission, interface en anglais, résultat en carte d'embarquement.
- Lien direct vers une mission : `/?unit=ps-welcome` (ids dans `src/data/tracks/`).
- **Outil de retour** : onglet jaune « Retour » en haut à droite, sélection d'un élément, texte copié dans le presse-papier.
- Responsive : sur ordinateur la scène occupe l'espace à droite du panneau ; sur téléphone elle est recadrée au-dessus du panneau sur les personnages.

## Limites connues

- **Aucun backend** : profil et progression en `localStorage` (clé `skylab.v1`). Les candidatures ne partent nulle part.
- Pas d'auth, pas d'espace coordinateur / admin, pas d'export des inscrits.
- Voix et accents dépendent des voix installées sur l'appareil (sinon une autre voix anglaise est utilisée).
- Contenu rédigé sans validation métier : à relire par les formateurs des partenaires (phraséologie OACI, procédures sûreté, vocabulaire piste).
- Pas encore de test de positionnement : le niveau est choisi librement dans le tableau.
- Pas de parcours Maintenance (annoncé « à venir » sur la landing).
- **Logos partenaires** intégrés (`public/brand/`), à valider avec les partenaires avant toute mise en ligne publique. L'avion qui peut s'écraser porte une livrée neutre SkyLab ; la livrée Air France est réservée au hero, à la piste et au terminal.
- Le mode démo (sans inscription) crédite quand même l'XP.

## Reprendre le travail (nouvelle session)

1. Lire ce fichier, puis [Parcours apprenant](parcours-apprenant.md) (le « pourquoi » du contenu) et [Contenu pédagogique](contenu-pedagogique.md) (le format des missions).
2. Lancer : `npm install` puis `npm run dev` (http://localhost:5173). Une mission directe : `/?unit=ps-welcome`.
3. Dernier commit poussé : `152e371` (v0.5) sur `origin/main`. Hors commit volontairement : voir [Workflow git](workflow-git.md).
4. Pour committer : relancer un agent Haiku de commit (l'ancien appartenait à la session précédente), cf. [Workflow git](workflow-git.md).
5. Préférences de l'utilisateur à respecter :
   - rendu **2.5D uniquement** (plus de 3D) ;
   - contenu **en anglais**, le français seulement en aide ;
   - toujours partir du besoin de l'**étudiant** qui vise un métier de l'aérien ;
   - « cours en physique » = cours **en présentiel** à CDG, jamais de cours de physique.
6. En attente côté utilisateur : retour sur la v0.5 (niveaux, difficulté, scènes) et validation du contenu par les formateurs partenaires.

## Prochaines étapes

Voir [Roadmap](roadmap.md). Priorités issues de l'approche utilisateur : tester avec de vrais étudiants, test de positionnement, exercices de prononciation (micro), validation du contenu par les formateurs.

Related: [Architecture technique](architecture.md), [Parcours apprenant](parcours-apprenant.md), [Roadmap](roadmap.md), [Journal](journal/INDEX.md)
